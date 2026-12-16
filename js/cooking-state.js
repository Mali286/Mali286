/* Atomic local cooking records. This module deliberately has no app or catalog dependencies. */
(function (global) {
  'use strict';

  const STATE_KEY = 'cookingState', EPSILON = 1e-7;
  const installations = new WeakMap();
  const fail = code => { throw new Error(code); };
  const record = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const finite = x => typeof x === 'number' && Number.isFinite(x);
  const grams = x => finite(x) && x > 0 && x <= 50000;
  const keyValid = x => typeof x === 'string' && /^[a-z][a-z0-9_]{0,63}$/.test(x) && !['constructor', 'prototype', '__proto__'].includes(x);
  const idValid = x => typeof x === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,159}$/.test(x);
  const textValid = (x, max) => typeof x === 'string' && x.trim().length > 0 && x.length <= max && !/[\u0000-\u001f\u007f]/.test(x);
  const rounded = x => Math.round(x * 1e9) / 1e9;

  function validDay(x, optional = false) {
    if (optional && x === '') return true;
    if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false;
    const date = new Date(x + 'T12:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === x;
  }

  // Reject non-JSON values instead of silently turning NaN/undefined into saved nulls.
  function copy(value, depth = 0, seen = new Set()) {
    if (depth > 30) fail('INVALID_COOKING_STATE');
    if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
    if (finite(value)) return value;
    if (!value || typeof value !== 'object' || seen.has(value)) fail('INVALID_COOKING_STATE');
    seen.add(value);
    let out;
    if (Array.isArray(value)) {
      out = Array.from(value, x => copy(x, depth + 1, seen));
    } else {
      if (Object.prototype.toString.call(value) !== '[object Object]') fail('INVALID_COOKING_STATE');
      out = {};
      for (const k of Object.keys(value)) {
        if (['__proto__', 'prototype', 'constructor'].includes(k)) fail('INVALID_COOKING_STATE');
        out[k] = copy(value[k], depth + 1, seen);
      }
    }
    seen.delete(value);
    return out;
  }

  function equal(a, b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(k => Object.hasOwn(b, k) && equal(a[k], b[k]));
  }

  function pantryRow(value) {
    if (!record(value) || !idValid(value.id) || !keyValid(value.key) || !grams(value.grams) || !validDay(value.expiry, true) || (value.archived !== undefined && typeof value.archived !== 'boolean')) fail('INVALID_COOKING_STOCK');
    return copy(value);
  }

  function pantryArray(value) {
    if (!Array.isArray(value) || value.length > 2000) fail('INVALID_COOKING_STOCK');
    const rows = value.map(pantryRow), ids = new Set();
    for (const row of rows) {
      if (ids.has(row.id)) fail('DUPLICATE_COOKING_STOCK');
      ids.add(row.id);
    }
    return rows;
  }

  function logArray(value) {
    if (!Array.isArray(value) || value.length > 100000 || value.some(x => !record(x))) fail('INVALID_COOKING_LOG');
    return copy(value);
  }

  function diaryEntry(value, eaten, rid) {
    if (!record(value) || !idValid(value.id) || value.rid !== rid || !validDay(value.date) || !finite(value.portions) || Math.abs(value.portions - eaten) > EPSILON || !record(value.nutrition)) fail('INVALID_COOKING_ENTRY');
    for (const key of ['p', 'c', 'f', 'kcal']) if (!finite(value.nutrition[key]) || value.nutrition[key] < 0 || value.nutrition[key] > 1e9) fail('INVALID_COOKING_ENTRY');
    return copy(value);
  }

  function nutritionSnapshot(value) {
    if (!record(value)) fail('INVALID_READY_MEAL');
    const result = {};
    for (const key of ['p', 'c', 'f', 'kcal']) {
      if (!finite(value[key]) || value[key] < 0 || value[key] > 1e9) fail('INVALID_READY_MEAL');
      result[key] = value[key];
    }
    return result;
  }

  function readyMealRecord(value) {
    if (!record(value) || !idValid(value.id) || !idValid(value.actionId) || !idValid(value.rid) || !textValid(value.title, 160) || typeof value.createdAt !== 'string' || value.createdAt.length > 64 || !Number.isFinite(Date.parse(value.createdAt)) || !validDay(value.cookedOn) || !validDay(value.consumeBy, true) || !finite(value.initialPortions) || value.initialPortions <= 0 || value.initialPortions > 20 || !finite(value.remainingPortions) || value.remainingPortions < 0 || value.remainingPortions > value.initialPortions || !record(value.recipeSnapshot) || !Array.isArray(value.recipeSnapshot.ingredients) || value.recipeSnapshot.ingredients.length === 0 || value.recipeSnapshot.ingredients.length > 100) fail('INVALID_READY_MEAL');
    const ingredients = value.recipeSnapshot.ingredients.map(row => {
      if (!Array.isArray(row) || row.length !== 2 || !keyValid(row[0]) || !finite(row[1]) || row[1] <= 0 || row[1] > 20000) fail('INVALID_READY_MEAL');
      return [...row];
    });
    if (value.gramsPerPortion !== null && (!finite(value.gramsPerPortion) || value.gramsPerPortion <= 0 || value.gramsPerPortion > 50000)) fail('INVALID_READY_MEAL');
    return {id: value.id, actionId: value.actionId, rid: value.rid, title: value.title, createdAt: value.createdAt, cookedOn: value.cookedOn, consumeBy: value.consumeBy, initialPortions: value.initialPortions, remainingPortions: value.remainingPortions, nutritionPerPortion: nutritionSnapshot(value.nutritionPerPortion), gramsPerPortion: value.gramsPerPortion, recipeSnapshot: {ingredients}};
  }

  function readyArray(value) {
    if (!Array.isArray(value) || value.length > 5000) fail('INVALID_READY_MEAL');
    const result = value.map(readyMealRecord), ids = new Set();
    for (const row of result) { if (ids.has(row.id)) fail('DUPLICATE_READY_MEAL'); ids.add(row.id); }
    return result;
  }

  function readyNutrition(batch, portions) {
    return Object.fromEntries(Object.entries(batch.nutritionPerPortion).map(([key, amount]) => [key, Math.round(amount * portions * 10) / 10]));
  }

  function readyActionRecord(value) {
    if (!record(value) || !idValid(value.id) || value.type !== 'eat-ready' || !idValid(value.batchId) || typeof value.createdAt !== 'string' || value.createdAt.length > 64 || !Number.isFinite(Date.parse(value.createdAt)) || !validDay(value.date) || !finite(value.portions) || value.portions <= 0 || value.portions > 20 || typeof value.undone !== 'boolean') fail('INVALID_READY_ACTION');
    const before = readyMealRecord(value.before), after = readyMealRecord(value.after);
    if (before.id !== value.batchId || value.portions > before.remainingPortions || !equal(after, {...before, remainingPortions: rounded(before.remainingPortions - value.portions)})) fail('INVALID_READY_ACTION');
    const logEntry = diaryEntry(value.logEntry, value.portions, before.rid);
    if (logEntry.id !== value.logId || logEntry.date !== value.date || logEntry.readyMealId !== before.id || logEntry.source !== 'ready-meal' || !equal(logEntry.nutrition, readyNutrition(before, value.portions))) fail('INVALID_READY_ACTION');
    return {id: value.id, type: 'eat-ready', batchId: value.batchId, createdAt: value.createdAt, date: value.date, portions: value.portions, before, after, logId: value.logId, logEntry, undone: value.undone};
  }

  function validMissing(value) {
    if (!record(value) || Object.keys(value).length > 100) fail('INVALID_COOKING_ACTION');
    const out = {};
    for (const [key, amount] of Object.entries(value)) {
      if (!keyValid(key) || !finite(amount) || amount <= 0 || amount > 1e6) fail('INVALID_COOKING_ACTION');
      out[key] = amount;
    }
    return out;
  }

  function actionRecord(value) {
    if (!record(value) || !idValid(value.id) || !idValid(value.rid) || !textValid(value.title, 160) || typeof value.createdAt !== 'string' || value.createdAt.length > 64 || !Number.isFinite(Date.parse(value.createdAt)) || !finite(value.cooked) || value.cooked < .25 || value.cooked > 20 || !finite(value.eaten) || value.eaten < 0 || value.eaten > value.cooked || typeof value.undone !== 'boolean' || !Array.isArray(value.consumed) || value.consumed.length > 2000) fail('INVALID_COOKING_ACTION');
    const seen = new Set();
    const consumed = value.consumed.map(row => {
      if (!record(row) || !idValid(row.id) || !keyValid(row.key) || !grams(row.grams) || row.archived !== false || typeof row.depleted !== 'boolean' || !Number.isInteger(row.index) || row.index < 0 || row.index > 2000 || seen.has(row.id)) fail('INVALID_COOKING_ACTION');
      seen.add(row.id);
      const before = pantryRow(row.before);
      if (before.id !== row.id || before.key !== row.key || before.expiry !== row.expiry || before.archived === true || row.grams > before.grams + EPSILON) fail('INVALID_COOKING_ACTION');
      let after = null;
      if (row.depleted) {
        if (row.after !== null || Math.abs(before.grams - row.grams) > EPSILON) fail('INVALID_COOKING_ACTION');
      } else {
        after = pantryRow(row.after);
        const expected = { ...before, grams: rounded(before.grams - row.grams) };
        if (expected.grams <= EPSILON || !equal(after, expected)) fail('INVALID_COOKING_ACTION');
      }
      return {id: row.id, key: row.key, grams: row.grams, expiry: row.expiry, archived: false, depleted: row.depleted, index: row.index, before, after};
    });
    const logEntry = value.eaten > 0 ? diaryEntry(value.logEntry, value.eaten, value.rid) : null;
    if (value.eaten > 0 ? value.logId !== logEntry.id : value.logId !== null || value.logEntry !== null) fail('INVALID_COOKING_ACTION');
    const readyMeal = value.readyMeal == null ? null : readyMealRecord(value.readyMeal);
    const readyMealId = value.readyMealId == null ? null : value.readyMealId;
    if (readyMeal ? readyMeal.id !== readyMealId || readyMeal.actionId !== value.id || readyMeal.rid !== value.rid || readyMeal.title !== value.title || Math.abs(readyMeal.initialPortions - (value.cooked - value.eaten)) > EPSILON || readyMeal.initialPortions !== readyMeal.remainingPortions : readyMealId !== null) fail('INVALID_COOKING_ACTION');
    return {id: value.id, rid: value.rid, title: value.title, createdAt: value.createdAt, cooked: value.cooked, eaten: value.eaten, logId: value.logId, logEntry, consumed, missing: validMissing(value.missing), readyMealId, readyMeal, undone: value.undone};
  }

  function envelope(value, current = {readyMeals: [], lastReadyAction: null}) {
    if (!record(value)) fail('INVALID_COOKING_STATE');
    const lastReadyAction = value.lastReadyAction === undefined ? current.lastReadyAction : value.lastReadyAction;
    return {version: 1, pantryItems: pantryArray(value.pantryItems), log: logArray(value.log), lastAction: value.lastAction === null ? null : actionRecord(value.lastAction), readyMeals: readyArray(value.readyMeals === undefined ? current.readyMeals : value.readyMeals), lastReadyAction: lastReadyAction == null ? null : readyActionRecord(lastReadyAction)};
  }

  function installCookingStorage(store) {
    if (!record(store) || typeof store.get !== 'function' || typeof store.set !== 'function') fail('INVALID_COOKING_STORE');
    if (installations.has(store)) return installations.get(store);
    const originalGet = store.get.bind(store), originalSet = store.set.bind(store);

    function readCurrent() {
      const value = originalGet(STATE_KEY, undefined);
      if (value !== undefined) {
        if (!record(value) || value.version !== 1 || !Array.isArray(value.pantryItems) || !Array.isArray(value.log)) fail('INVALID_COOKING_STATE');
        // Invalid receipts never become UI data; the stock and diary remain readable.
        let lastAction = null;
        if (value.lastAction != null) { try { lastAction = actionRecord(value.lastAction); } catch {} }
        let lastReadyAction = null;
        if (value.lastReadyAction != null) { try { lastReadyAction = readyActionRecord(value.lastReadyAction); } catch {} }
        return {version: 1, pantryItems: copy(value.pantryItems), log: copy(value.log), lastAction, readyMeals: readyArray(value.readyMeals === undefined ? [] : value.readyMeals), lastReadyAction};
      }
      const stock = originalGet('pantryItems', []), log = originalGet('log', []);
      return {version: 1, pantryItems: Array.isArray(stock) ? copy(stock) : [], log: Array.isArray(log) ? copy(log) : [], lastAction: null, readyMeals: [], lastReadyAction: null};
    }

    function write(value) {
      // One setItem underneath the adapter is the only persisted mutation.
      try { return originalSet(STATE_KEY, copy(value)) === true; } catch { return false; }
    }

    store.get = function (key, fallback) {
      if (!['pantryItems', 'log', 'readyMeals'].includes(key)) return originalGet(key, fallback);
      try { return readCurrent()[key]; } catch { return copy(Array.isArray(fallback) ? fallback : []); }
    };
    store.set = function (key, value) {
      if (!['pantryItems', 'log', 'readyMeals'].includes(key)) return originalSet(key, value);
      try {
        const current = readCurrent();
        if (!Array.isArray(value)) return false;
        current[key] = key === 'readyMeals' ? readyArray(value) : copy(value);
        return write(current);
      } catch { return false; }
    };
    const api = {
      read() { return readCurrent(); },
      commit(value) {
        try {
          const current = readCurrent(), next = envelope(value, current);
          if (value.expected) {
            if (!equal(current.pantryItems, value.expected.pantryItems) || !equal(current.log, value.expected.log)) return false;
            if (Object.hasOwn(value.expected, 'lastAction') && !equal(current.lastAction, value.expected.lastAction)) return false;
            if (Object.hasOwn(value.expected, 'readyMeals') && !equal(current.readyMeals, value.expected.readyMeals)) return false;
            if (Object.hasOwn(value.expected, 'lastReadyAction') && !equal(current.lastReadyAction, value.expected.lastReadyAction)) return false;
          }
          if (next.lastAction && current.lastAction?.id === next.lastAction.id) {
            const unchanged = equal(current.lastAction, next.lastAction), readyChanged = !equal(current.lastReadyAction, next.lastReadyAction);
            if (unchanged ? !readyChanged : current.lastAction.undone || !next.lastAction.undone || !equal({...current.lastAction, undone: true}, next.lastAction)) return false;
          }
          if (next.lastReadyAction && current.lastReadyAction?.id === next.lastReadyAction.id) {
            const unchanged = equal(current.lastReadyAction, next.lastReadyAction), cookChanged = !equal(current.lastAction, next.lastAction);
            if (unchanged ? !cookChanged : current.lastReadyAction.undone || !next.lastReadyAction.undone || !equal({...current.lastReadyAction, undone: true}, next.lastReadyAction)) return false;
          }
          return write(next);
        } catch { return false; }
      }
    };
    installations.set(store, api);
    return api;
  }

  function prepareCookedMeal(input) {
    if (!record(input)) fail('INVALID_COOKING_INPUT');
    const {ingredients, cooked, eaten, date, id, title, rid, createdAt} = input;
    if (!finite(cooked) || cooked < .25 || cooked > 20 || !finite(eaten) || eaten < 0 || eaten > cooked || !validDay(date) || !Array.isArray(ingredients) || ingredients.length === 0 || ingredients.length > 100) fail('INVALID_COOKING_INPUT');
    const beforeItems = pantryArray(input.pantryItems), beforeLog = logArray(input.log), beforeReady = readyArray(input.readyMeals === undefined ? [] : input.readyMeals), needed = new Map();
    const lastReadyAction = input.lastReadyAction == null ? null : readyActionRecord(input.lastReadyAction);
    for (const row of ingredients) {
      if (!Array.isArray(row) || row.length !== 2 || !keyValid(row[0]) || !finite(row[1]) || row[1] <= 0 || row[1] > 20000) fail('INVALID_COOKING_INGREDIENT');
      needed.set(row[0], rounded((needed.get(row[0]) || 0) + row[1] * cooked));
    }
    if ([...needed.values()].reduce((a, b) => a + b, 0) > 1e6) fail('INVALID_COOKING_INGREDIENT');
    const nextById = new Map(beforeItems.map(x => [x.id, x])), consumed = [], missing = {};
    for (const [key, amount] of needed) {
      let remaining = amount;
      const available = beforeItems.map((row, index) => ({row, index})).filter(({row}) => row.key === key && !row.archived && (!row.expiry || row.expiry >= date)).sort((a, b) => (a.row.expiry || '9999-99-99').localeCompare(b.row.expiry || '9999-99-99') || a.index - b.index);
      for (const {row, index} of available) {
        if (remaining <= EPSILON) break;
        const taken = rounded(Math.min(row.grams, remaining));
        if (taken <= 0) continue;
        const rest = rounded(row.grams - taken), depleted = rest <= EPSILON;
        const after = depleted ? null : {...row, grams: rest};
        consumed.push({id: row.id, key, grams: depleted ? row.grams : taken, expiry: row.expiry, archived: false, depleted, index, before: copy(row), after});
        if (after) nextById.set(row.id, after); else nextById.delete(row.id);
        remaining = rounded(Math.max(0, remaining - (depleted ? row.grams : taken)));
      }
      if (remaining > EPSILON) missing[key] = remaining;
    }
    const entry = eaten > 0 ? diaryEntry(input.entry, eaten, rid) : null;
    if (entry && (entry.date !== date || beforeLog.some(row => row.id === entry.id))) fail('DUPLICATE_COOKING_ENTRY');
    let readyMeal = null;
    const remainder = rounded(cooked - eaten);
    // Older callers without a per-portion snapshot retain their previous zero-eaten behavior.
    // The app always supplies the unrounded recipe nutrients, including when nothing is eaten yet.
    const perPortion = input.nutritionPerPortion === undefined ? entry && Object.fromEntries(Object.entries(entry.nutrition).map(([key, amount]) => [key, amount / eaten])) : nutritionSnapshot(input.nutritionPerPortion);
    if (remainder > EPSILON && perPortion) {
      readyMeal = readyMealRecord({id: 'ready-' + id, actionId: id, rid, title, createdAt, cookedOn: date, consumeBy: input.consumeBy === undefined ? '' : input.consumeBy, initialPortions: remainder, remainingPortions: remainder, nutritionPerPortion: perPortion, gramsPerPortion: input.gramsPerPortion === undefined ? null : input.gramsPerPortion, recipeSnapshot: {ingredients: copy(ingredients)}});
      if (beforeReady.some(row => row.id === readyMeal.id)) fail('DUPLICATE_READY_MEAL');
    }
    const lastAction = actionRecord({id, rid, title, createdAt, cooked, eaten, logId: entry?.id || null, logEntry: entry, consumed, missing, readyMealId: readyMeal?.id || null, readyMeal, undone: false});
    const expected = {pantryItems: copy(beforeItems), log: copy(beforeLog), readyMeals: copy(beforeReady), lastReadyAction: copy(lastReadyAction)};
    if (Object.hasOwn(input, 'lastAction')) expected.lastAction = input.lastAction == null ? null : actionRecord(input.lastAction);
    return {pantryItems: beforeItems.flatMap(row => nextById.has(row.id) ? [copy(nextById.get(row.id))] : []), log: entry ? [...beforeLog, entry] : beforeLog, lastAction, readyMeals: readyMeal ? [...beforeReady, copy(readyMeal)] : beforeReady, lastReadyAction, missing: copy(missing), expected};
  }

  function prepareUndoCookedMeal(input) {
    if (!record(input)) fail('COOKING_UNDO_CONFLICT');
    const pantryItems = pantryArray(input.pantryItems), log = logArray(input.log), action = actionRecord(input.lastAction), readyMeals = readyArray(input.readyMeals === undefined ? [] : input.readyMeals);
    const lastReadyAction = input.lastReadyAction == null ? null : readyActionRecord(input.lastReadyAction);
    if (action.undone) fail('COOKING_ALREADY_UNDONE');
    const positions = new Map(pantryItems.map((row, index) => [row.id, index]));
    for (const row of action.consumed) {
      const index = positions.get(row.id);
      if (row.after === null ? index !== undefined : index === undefined || !equal(pantryItems[index], row.after)) fail('COOKING_UNDO_CONFLICT');
    }
    let logIndex = -1;
    if (action.logId !== null) {
      const matches = log.flatMap((row, index) => row.id === action.logId ? [index] : []);
      if (matches.length !== 1 || !equal(log[matches[0]], action.logEntry)) fail('COOKING_UNDO_CONFLICT');
      logIndex = matches[0];
    }
    if (action.readyMealId !== null && !equal(readyMeals.find(row => row.id === action.readyMealId), action.readyMeal)) fail('COOKING_UNDO_CONFLICT');
    // Check every conflict before restoring any row or diary entry.
    const restored = pantryItems.map(row => copy(row));
    for (const row of action.consumed.filter(row => row.after !== null)) restored[positions.get(row.id)] = copy(row.before);
    for (const row of action.consumed.filter(row => row.after === null).sort((a, b) => a.index - b.index)) restored.splice(Math.min(row.index, restored.length), 0, copy(row.before));
    return {pantryItems: restored, log: log.filter((_, index) => index !== logIndex), lastAction: {...action, undone: true}, readyMeals: readyMeals.filter(row => row.id !== action.readyMealId), lastReadyAction, expected: {pantryItems: copy(pantryItems), log: copy(log), lastAction: copy(action), readyMeals: copy(readyMeals), lastReadyAction: copy(lastReadyAction)}};
  }

  function prepareEatReadyMeal(input) {
    const state = envelope(input), {batchId, portions, date, id, createdAt} = input;
    const batch = state.readyMeals.find(row => row.id === batchId);
    if (!batch || !finite(portions) || portions <= 0 || portions > batch.remainingPortions || !validDay(date) || !idValid(id)) fail('INVALID_READY_PORTIONS');
    if (batch.consumeBy && batch.consumeBy < date && input.allowPastDate !== true) fail('READY_MEAL_DATE_PASSED');
    if (state.lastReadyAction?.id === id || state.log.some(row => row.id === 'meal-' + id)) fail('DUPLICATE_READY_ACTION');
    const after = {...batch, remainingPortions: rounded(batch.remainingPortions - portions)};
    const entry = {id: 'meal-' + id, date, rid: batch.rid, label: batch.title, portions, nutrition: readyNutrition(batch, portions), source: 'ready-meal', readyMealId: batch.id};
    if (batch.gramsPerPortion !== null) entry.grams = Math.round(batch.gramsPerPortion * portions * 10) / 10;
    const lastReadyAction = readyActionRecord({id, type: 'eat-ready', batchId, portions, date, createdAt, before: batch, after, logId: entry.id, logEntry: entry, undone: false});
    return {...state, readyMeals: state.readyMeals.map(row => row.id === batch.id ? copy(after) : row), log: [...state.log, entry], lastReadyAction, expected: copy(state)};
  }

  function prepareUndoReadyMeal(input) {
    const state = envelope(input), action = state.lastReadyAction;
    if (!action || action.undone) fail('READY_MEAL_ALREADY_UNDONE');
    const batch = state.readyMeals.find(row => row.id === action.batchId), matches = state.log.flatMap((row, index) => row.id === action.logId ? [index] : []);
    if (!equal(batch, action.after) || matches.length !== 1 || !equal(state.log[matches[0]], action.logEntry)) fail('READY_MEAL_UNDO_CONFLICT');
    return {...state, readyMeals: state.readyMeals.map(row => row.id === action.batchId ? copy(action.before) : row), log: state.log.filter((_, index) => index !== matches[0]), lastReadyAction: {...action, undone: true}, expected: copy(state)};
  }

  global.installCookingStorage = installCookingStorage;
  global.prepareCookedMeal = prepareCookedMeal;
  global.prepareUndoCookedMeal = prepareUndoCookedMeal;
  global.prepareEatReadyMeal = prepareEatReadyMeal;
  global.prepareUndoReadyMeal = prepareUndoReadyMeal;
})(globalThis);
