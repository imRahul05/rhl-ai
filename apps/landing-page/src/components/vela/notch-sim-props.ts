import type { Dispatch } from 'react';

import type { SimAction } from './notch-simulator-state';
import type { SimState } from './notch-simulator-types';
import type { SimView } from './notch-simulator-view';
import type { SimOperations } from './use-notch-sim';

/** Props shared by every simulator view component: state to read, `dispatch`/`ops` to act. */
export interface NotchSimProps {
  readonly state: SimState;
  readonly view: SimView;
  readonly dispatch: Dispatch<SimAction>;
  readonly ops: SimOperations;
}
