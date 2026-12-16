export type Role = 'SALES' | 'LOGISTICS' | 'ADMIN';
export type Tab = 'quotes' | 'dispatch' | 'sla-dacte' | 'registrations' | 'reports';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface UserItem extends UserSession {
  active: boolean;
}

export interface Carrier {
  id: string;
  name: string;
  cnpj: string;
  serviceType: string;
  slaTargetPct: string | number;
  active: boolean;
}

export interface Proposal {
  id: string;
  carrierId: string;
  carrierName: string;
  quotedPrice: string | number;
  deliveryDays: number;
  modal: string;
  isWinner: boolean;
  notes?: string | null;
}

export interface Quote {
  id: string;
  controlCode: string;
  customerName: string;
  originLocation: string;
  destinationZip: string;
  destinationCity?: string | null;
  volumesCount: number | null;
  estimatedWeight: string | number | null;
  estimatedCubageM3: string | number | null;
  cargoValue: string | number;
  isSpecialRoundTrip: boolean;
  specialReason?: string | null;
  salespersonName?: string | null;
  logisticsUserName?: string | null;
  proposals: Proposal[];
}

export interface Shipment {
  id: string;
  trackingCode: string;
  invoiceNumber?: string | null;
  quoteRequestId?: string | null;
  quoteControlCode?: string | null;
  customerName?: string | null;
  estimatedWeight?: string | number | null;
  estimatedCubageM3?: string | number | null;
  isSpecialRoundTrip?: boolean;
  carrierId: string;
  carrierName: string;
  destinationZip: string;
  actualWeight: string | number;
  actualCubageM3?: string | number | null;
  quotedPrice: string | number;
  estimatedDeliveryAt: string;
  deliveredAt?: string | null;
  slaStatus: 'ON_TIME' | 'AT_RISK' | 'LATE' | 'DELIVERED_LATE';
  weightDiffKg: number | null;
}

export interface DacteAudit {
  id: string;
  shipmentId: string;
  trackingCode: string;
  invoiceNumber?: string | null;
  carrierName: string;
  dacteNumber?: string | null;
  quotedPrice: string | number;
  billedPrice: string | number;
  difference: string | number;
  divergenceType: string;
  notes?: string | null;
  approvedForPay: boolean;
}

export interface ReportSummary {
  byCarrier: Array<{
    carrierId: string;
    carrierName: string;
    slaTargetPct: string | number;
    totalShipments: number;
    onTimeCount: number;
    lateCount: number;
    otdPct: number | null;
    totalQuoted: string | number;
    totalBilled: string | number;
    totalDifference: string | number;
  }>;
  byDivergence: Array<{
    divergenceType: string;
    count: number;
    totalDifference: string | number;
  }>;
  bySalesperson: Array<{
    salespersonName: string;
    quotesCount: number;
    specialRoundTripCount: number;
    shipmentsCount: number;
    totalQuoted: string | number;
    totalBilled: string | number;
  }>;
}
