import { loadBudget } from './data/budgetRepository';
import { createStore } from './kit/data/createStore';

export const { DataProvider, useData } = createStore(loadBudget);
