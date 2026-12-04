/** All money is stored as integer satang (1 baht = 100 satang) so sums never drift. */
export type Satang = number;

export type GroupType = "bill" | "trip";
export type SplitMode = "equal" | "hours" | "shares" | "exact";

export interface Member {
  id: string;
  name: string;
  /** PromptPay phone (10 digits) or national ID (13 digits); needed only to receive money. */
  promptpay?: string;
  /** Tagged as a drinker: one tap to split drinks among them. */
  drinker?: boolean;
  /** Default hours stayed, used by the "hours" split. */
  hours?: number;
}

export interface Item {
  id: string;
  name: string;
  /** Total for this line, in satang. */
  amount: Satang;
  /** Who paid. Bill groups use the group's payer. null = not paid yet. */
  payerId: string | null;
  participants: string[];
  mode: SplitMode;
  /** hours or shares per member (modes "hours" / "shares"). */
  weights: Record<string, number>;
  /** satang per member (mode "exact"). */
  exact: Record<string, Satang>;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  type: GroupType;
  members: Member[];
  items: Item[];
  /** Bill groups only. */
  payerId: string | null;
  serviceCharge: boolean;
  vat: boolean;
  /** Transfers marked paid, keyed "fromId>toId". */
  paid: Record<string, boolean>;
  createdAt: string;
}

export interface Transfer {
  from: string;
  to: string;
  amount: Satang;
}
