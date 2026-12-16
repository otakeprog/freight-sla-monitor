import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Filter,
  LayoutDashboard,
  MapPin,
  Package,
  Plus,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';

// ============================================================================
// Tipos e Catálogos Baseados em "CONTROLE DE COTACAO - 2026.xlsx"
// ============================================================================

type PaymentMode = 'REMETENTE (CIF)' | 'DESTINATÁRIO (FOB)';
type PreferenceType = 'PREÇO' | 'PRAZO' | 'PREÇO/PRAZO' | 'OUTROS';
type ModalType = 'RODOVIÁRIO' | 'AÉREO';
type MonitoringStatus =
  | 'VALIDA'
  | 'Em ROTA'
  | 'COBRAR'
  | 'FINALIZADO'
  | 'INVALIDO'
  | 'sem saida';
type BillingAudit = 'OK' | 'NG' | 'OFF';
type NavSectionId =
  | 'overview'
  | 'quote-email'
  | 'monitoring'
  | 'carriers'
  | 'requesters'
  | 'clients'
  | 'boxes-holidays'
  | 'reports';

interface VolumeItem {
  id: string;
  lengthCm: number; // C
  widthCm: number; // L
  heightCm: number; // A
  weightKg: number; // P
}

interface CarrierProposal {
  carrierCode: string;
  carrierName: string;
  price: number | null;
  days?: number;
  notes?: string;
}

interface OccurrenceRecord {
  code: number;
  nature: string;
}

interface QuoteRecord {
  id: string;
  code: string; // ex: 26/0001
  requestDate: string; // YYYY-MM-DD
  requester: string;
  requesterEmail: string;
  paymentMode: PaymentMode;
  senderCnpj: string;
  recipientCnpj: string;
  originCity: string;
  originUf: string;
  destinationCity: string;
  destinationUf: string;
  customerName: string;
  preference: PreferenceType;
  invoiceValue: number; // Valor NF
  cargoContent: string;
  boxType: string;
  carrierNote: string;
  volumes: VolumeItem[];
  proposals: CarrierProposal[];
  renegotiationPrice: number | null;
  winnerCarrierName: string;
  modal: ModalType;
  deliveryDays: number;
  expeditionDate: string | null; // YYYY-MM-DD
  exitInvoiceNumber: string; // NF de saída
  cteNumber: string;
  billedPrice: number | null;
  monitoringStatus: MonitoringStatus;
  deliveredFlag: 'SIM' | 'NÃO' | 'PENDENTE';
  occurrenceCode: number | null;
  occurrenceDetail: string;
}

interface RequesterItem {
  id: string;
  code: number;
  name: string;
  email: string;
  sector: string;
  sectorCategory: string;
  roleTitle: string;
  active: boolean;
}

interface ClientBuyerItem {
  id: string;
  cnpj: string;
  name: string;
  uf: string;
  city: string;
  receivingNotes: string;
  isRosa: boolean;
  rosaProblem: string;
  rosaSolution: string;
}

interface BoxCatalogItem {
  id: string;
  code: string;
  name: string;
  lengthCm: number; // C
  widthCm: number; // L
  heightCm: number; // A
  weightKg: number;
  supplier: string;
  valid: 'S' | 'N';
}

interface CarrierDirectoryItem {
  code: string;
  name: string;
  active: boolean;
  defaultEmails: string;
  sectorContacts: Array<{
    sector: string;
    person: string;
    contact: string;
    email?: string;
  }>;
  trackingUrl: string;
  portalLogin: string;
  portalPassword: string;
  loginHint: string;
}

interface HolidayItem {
  date: string; // YYYY-MM-DD
  name: string;
  weekday: string;
  year: number;
}

// ============================================================================
// Dados Iniciais Realistas Extraídos de "CONTROLE DE COTACAO - 2026.xlsx"
// ============================================================================

const INITIAL_REQUESTERS: RequesterItem[] = [
  {
    id: 'sol-1',
    code: 1,
    name: 'ALINE',
    email: 'comercial.a@panamedical.com.br',
    sector: 'COMERCIAL',
    sectorCategory: 'COMERCIAL A',
    roleTitle: 'ASS. COMERCIAL',
    active: true,
  },
  {
    id: 'sol-2',
    code: 2,
    name: 'DANILLO',
    email: 'atec@panamedical.com.br',
    sector: 'ATEC',
    sectorCategory: 'ATEC C',
    roleTitle: 'ENG. ELÉTRICA',
    active: true,
  },
  {
    id: 'sol-5',
    code: 5,
    name: 'HORACIO',
    email: 'comercial.h@panamedical.com.br',
    sector: 'COMERCIAL',
    sectorCategory: 'COMERCIAL C',
    roleTitle: 'SEN. VENDAS',
    active: true,
  },
  {
    id: 'sol-8',
    code: 8,
    name: 'KEVIN',
    email: 'comercial.k@panamedical.com.br',
    sector: 'COMERCIAL',
    sectorCategory: 'COMERCIAL C',
    roleTitle: 'EXECUTIVO VENDAS',
    active: true,
  },
  {
    id: 'sol-11',
    code: 11,
    name: 'MARIANA',
    email: 'comercial.m@panamedical.com.br',
    sector: 'ATEC',
    sectorCategory: 'ATEC B',
    roleTitle: 'ESPECIALISTA ATEC',
    active: true,
  },
  {
    id: 'sol-13',
    code: 13,
    name: 'MIKI',
    email: 'adm1@panamedical.com.br',
    sector: 'ADM',
    sectorCategory: 'ADM A',
    roleTitle: 'ANALISTA ADM',
    active: true,
  },
  {
    id: 'sol-14',
    code: 14,
    name: 'OTAKE',
    email: 'almoxarifado@panamedical.com.br',
    sector: 'ALMOXARIFADO',
    sectorCategory: 'ALMOXARIFADO C',
    roleTitle: 'COORD. LOGÍSTICA',
    active: true,
  },
  {
    id: 'sol-17',
    code: 17,
    name: 'THOMAS',
    email: 'comercial.t@panamedical.com.br',
    sector: 'COMERCIAL',
    sectorCategory: 'COMERCIAL A',
    roleTitle: 'ASS. COMERCIAL',
    active: true,
  },
  {
    id: 'sol-21',
    code: 21,
    name: 'VITÓRIA',
    email: 'atec.v@panamedical.com.br',
    sector: 'ATEC',
    sectorCategory: 'ATEC A',
    roleTitle: 'ANALISTA ATEC',
    active: true,
  },
  {
    id: 'sol-23',
    code: 23,
    name: 'RAFAELA',
    email: 'adm3@panamedical.com.br',
    sector: 'ADM',
    sectorCategory: 'ADM A',
    roleTitle: 'ASSISTENTE ADM',
    active: true,
  },
];

const INITIAL_CLIENTS: ClientBuyerItem[] = [
  {
    id: 'cli-1',
    cnpj: '52.956.901/0001-55',
    name: 'HOSPITAL NOVO ATIBAIA',
    uf: 'SP',
    city: 'ATIBAIA',
    receivingNotes: 'Confirmar setor responsável, horário e telefone do recebedor na cotação.',
    isRosa: true,
    rosaProblem: 'FILA DE ESPERA NO RECEBIMENTO',
    rosaSolution:
      'Na elaboração da cotação pedir para o solicitante informar o número de telefone do recebedor, horário de recebimento e o setor responsável.',
  },
  {
    id: 'cli-2',
    cnpj: '60.003.761/0001-29',
    name: 'FUND FAC REG DE MEDICINA DE SAO JOSE DO RIO PRETO',
    uf: 'SP',
    city: 'SÃO JOSÉ DO RIO PRETO',
    receivingNotes: 'Seg a Qui 7h30–11h30 e 13h–16h30; Sex 7h30–11h30 e 13h–15h30 (A/C Recebimento).',
    isRosa: true,
    rosaProblem: 'FILA DE ESPERA NO RECEBIMENTO',
    rosaSolution:
      'Informar telefone do recebedor, horário e setor responsável. Respeitar janelas de seg a qui e sexta.',
  },
  {
    id: 'cli-3',
    cnpj: '00.942.995/0001-63',
    name: 'INSTITUTO DO CANCER INFANTIL E PEDIATRIA ESPECIALIZADA ICIPE',
    uf: 'DF',
    city: 'BRASÍLIA',
    receivingNotes: 'Setor Noroeste - A/C CAF | Seg a Sex 08h–12h e 14h–17h.',
    isRosa: false,
    rosaProblem: '',
    rosaSolution: '',
  },
  {
    id: 'cli-4',
    cnpj: '84.694.405/0001-67',
    name: 'ASSOCIAÇAO BENEFICENTE EVANGELICA DE JOINVILLE - HOSPITAL DONA HELENA',
    uf: 'SC',
    city: 'JOINVILLE',
    receivingNotes: 'Coleta/entrega 2ª a 6ª 08h–11h45 e 13h–15h30 | Rua XV de Novembro, 964.',
    isRosa: false,
    rosaProblem: '',
    rosaSolution: '',
  },
  {
    id: 'cli-5',
    cnpj: '60.448.040/0001-22',
    name: 'HOSPITAL DAS CLINICAS DA FAC DE MED DA UNIV DE SP',
    uf: 'SP',
    city: 'BARUERI',
    receivingNotes: 'Av. Aruanã, 280 - Tamboré | Galpões América do Sul e Central (Doca 01).',
    isRosa: false,
    rosaProblem: '',
    rosaSolution: '',
  },
];

const INITIAL_BOXES: BoxCatalogItem[] = [
  {
    id: 'box-1',
    code: 'MLT-C',
    name: 'Caixa de Papelão',
    lengthCm: 36,
    widthCm: 18,
    heightCm: 10,
    weightKg: 0.3,
    supplier: 'NETEMBALAGENS',
    valid: 'S',
  },
  {
    id: 'box-2',
    code: 'TRIP-01',
    name: 'Iron Case',
    lengthCm: 60,
    widthCm: 85,
    heightCm: 40,
    weightKg: 8.5,
    supplier: 'DALILA CUSCAN',
    valid: 'S',
  },
  {
    id: 'box-3',
    code: 'MLT-P',
    name: 'Maleta Plastica',
    lengthCm: 40,
    widthCm: 30,
    heightCm: 20,
    weightKg: 1.8,
    supplier: 'FAB. PRÓPRIA',
    valid: 'S',
  },
  {
    id: 'box-4',
    code: 'CVLIS-25',
    name: 'Pacote',
    lengthCm: 25,
    widthCm: 13,
    heightCm: 8,
    weightKg: 0.25,
    supplier: 'NETEMBALAGENS',
    valid: 'S',
  },
  {
    id: 'box-5',
    code: 'ENV-01',
    name: 'Envelope',
    lengthCm: 35,
    widthCm: 25,
    heightCm: 2,
    weightKg: 0.1,
    supplier: 'NETEMBALAGENS',
    valid: 'S',
  },
  {
    id: 'box-6',
    code: 'VAR-01',
    name: 'Variados',
    lengthCm: 50,
    widthCm: 40,
    heightCm: 30,
    weightKg: 2.5,
    supplier: 'FAB. PRÓPRIA',
    valid: 'S',
  },
];

const INITIAL_CARRIERS: CarrierDirectoryItem[] = [
  {
    code: '1',
    name: '1 - PROGRESSIVA',
    active: true,
    defaultEmails:
      'comercial@progressivatransportes.com.br;atendimento@progressivatransportes.com.br;operacional@progressivatransportes.com.br;vendas@progressivatransportes.com.br',
    sectorContacts: [
      { sector: 'COMERCIAL/COTAÇÃO', person: 'ANDRESSA E THAINA', contact: '(11) 94030-5742' },
      { sector: 'SAC', person: 'MIRIELY | BEATRIZ | SOFHIA', contact: '(11) 94721-4869' },
      { sector: 'RASTREIO/COLETA REVERSA', person: 'ANA', contact: '(11) 94739-8789' },
      { sector: 'FATURAMENTO', person: 'MATEUS', contact: '(11) 94370-1668' },
    ],
    trackingUrl: 'https://progressivatransportes.eslcloud.com.br/guest/dashboard',
    portalLogin: 'almoxarifado@panamedical.com.br',
    portalPassword: '••••••••••••',
    loginHint: 'Sempre digitar e-mail e senha manualmente; não aceitar sugestão automática de login.',
  },
  {
    code: '2',
    name: '2 - TCE',
    active: true,
    defaultEmails: 'comercial3@tcetransportes.com.br;cotacao@tcetransportes.com.br',
    sectorContacts: [
      { sector: 'COMERCIAL/COTAÇÃO', person: 'POLIANDRA | DAIANE', contact: '(11) 97125-6000' },
      { sector: 'COLETA', person: 'TAYANE', contact: '(11) 91186-6362' },
      { sector: 'OCORRÊNCIAS', person: 'ICARO E FRANCINE E NICOLAS', contact: '(11) 94452-8527' },
      { sector: 'FINANCEIRO', person: 'ALICE', contact: '(11) 98342-0038' },
    ],
    trackingUrl: 'https://www.sislognet.com.br/Cliente/Account/Index/61',
    portalLogin: 'PANAMEDICAL',
    portalPassword: '•••••••',
    loginHint: 'Acesso via Sislognet com usuário PANAMEDICAL.',
  },
  {
    code: '3',
    name: '3 - STARNET',
    active: true,
    defaultEmails:
      'comercial@starnettransportes.com.br;comercial1@starnettransportes.com.br;contato@starnettransportes.com.br',
    sectorContacts: [
      { sector: 'COMERCIAL/COTAÇÃO', person: 'EQUIPE STARNET', contact: 'contato@starnettransportes.com.br' },
    ],
    trackingUrl: 'https://starnet.eslcloud.com.br/tms',
    portalLogin: 'almoxarifado@panamedical.com.br',
    portalPassword: '••••••••',
    loginHint: 'Sempre marcar "Sou Cliente"; se falhar, utilizar a opção de trocar senha.',
  },
  {
    code: '4',
    name: '4 - AirSupply',
    active: true,
    defaultEmails: 'cotacao@airsupply.com.br;operacional@airsupply.com.br',
    sectorContacts: [
      { sector: 'CARGA AÉREA / EXPRESSA', person: 'MESA AÉREA', contact: 'cotacao@airsupply.com.br' },
    ],
    trackingUrl: 'https://airsupply.com.br/rastreio',
    portalLogin: 'PANAMEDICAL',
    portalPassword: '•••••••',
    loginHint: 'Pesquisar pelo número da NF de saída ou CT-e/AWB.',
  },
  {
    code: '5',
    name: '5 - TCE',
    active: true,
    defaultEmails: 'comercial3@tcetransportes.com.br;cotacao@tcetransportes.com.br',
    sectorContacts: [
      { sector: 'FARMACÊUTICA / ROTA', person: 'TATIANA / OCORRÊNCIAS', contact: '(11) 97566-8337' },
    ],
    trackingUrl: 'https://www.sislognet.com.br/Cliente/Account/Index/61',
    portalLogin: 'PANAMEDICAL',
    portalPassword: '•••••••',
    loginHint: 'Mesma credencial operacional do portal Sislognet.',
  },
  {
    code: '6',
    name: '6 - CML',
    active: true,
    defaultEmails: 'cotacoes@cmlcargas.com.br;atendimento@cmlcargas.com.br',
    sectorContacts: [
      { sector: 'OPERAÇÕES & COTAÇÃO', person: 'ATENDIMENTO CML', contact: 'cotacoes@cmlcargas.com.br' },
    ],
    trackingUrl: 'https://cmlcargas.com.br/rastreamento',
    portalLogin: '65482309000100',
    portalPassword: '•••••••',
    loginHint: 'Consultar por CNPJ ou número da Nota Fiscal.',
  },
  {
    code: '7',
    name: '7 - LOGGICA CARGAS',
    active: true,
    defaultEmails:
      'comercial4@loggicacargas.com.br;comercial3@loggicacargas.com.br;operacionalsp@loggicacargas.com.br;comercial@loggicacargas.com.br',
    sectorContacts: [
      {
        sector: 'COTAÇÃO',
        person: 'CRISTIANA DORNELLAS | ISIS SOPHIE',
        contact: '(11) 95893-7796',
        email: 'comercial4@loggicacargas.com.br',
      },
      {
        sector: 'SAC',
        person: 'BARBARA | ANA JULIA',
        contact: '(11) 97670-1287',
        email: 'atendimento@loggicacargas.com.br',
      },
      {
        sector: 'OPERAÇÕES',
        person: 'VINICIUS',
        contact: 'operacionalsp@loggicacargas.com.br',
      },
      {
        sector: 'FINANCEIRO',
        person: 'SHIRLENE',
        contact: 'financeiro@loggicacargas.com.br',
      },
    ],
    trackingUrl: 'https://loggica.brudam.com.br/site/',
    portalLogin: '65482309000100',
    portalPassword: '••••••••••',
    loginHint: 'Portal Brudam — login com CNPJ 65482309000100.',
  },
  {
    code: '8',
    name: '8 - AEXLOG',
    active: true,
    defaultEmails:
      'comercial3@aexlog.com.br;viviane.santos@aexlog.com.br;comercial@aexlog.com.br',
    sectorContacts: [
      {
        sector: 'COTAÇÃO',
        person: 'SOLANGE | VIVIANE | GERAL',
        contact: 'comercial3@aexlog.com.br',
      },
      {
        sector: 'SAC',
        person: 'MEIRE',
        contact: 'sac.aex@aexlog.com.br',
      },
      {
        sector: 'FINANCEIRO',
        person: 'ELAINE',
        contact: 'financeiro@aexlog.com.br',
      },
    ],
    trackingUrl: 'https://aexlog.brudam.com.br/site/',
    portalLogin: 'PANAMEDICAL',
    portalPassword: '••••••••••',
    loginHint: 'Portal Brudam — usuário PANAMEDICAL.',
  },
];

const INITIAL_HOLIDAYS: HolidayItem[] = [
  { date: '2026-01-01', name: 'Confraternização Universal', weekday: 'quinta-feira', year: 2026 },
  { date: '2026-02-16', name: 'Carnaval', weekday: 'segunda-feira', year: 2026 },
  { date: '2026-02-17', name: 'Carnaval', weekday: 'terça-feira', year: 2026 },
  { date: '2026-04-03', name: 'Sexta-feira Santa', weekday: 'sexta-feira', year: 2026 },
  { date: '2026-04-21', name: 'Tiradentes', weekday: 'terça-feira', year: 2026 },
  { date: '2026-05-01', name: 'Dia do Trabalho', weekday: 'sexta-feira', year: 2026 },
  { date: '2026-06-04', name: 'Corpus Christi', weekday: 'quinta-feira', year: 2026 },
  { date: '2026-09-07', name: 'Independência do Brasil', weekday: 'segunda-feira', year: 2026 },
  { date: '2026-10-12', name: 'Nossa Sra. Aparecida', weekday: 'segunda-feira', year: 2026 },
  { date: '2026-11-02', name: 'Finados', weekday: 'segunda-feira', year: 2026 },
  { date: '2026-11-15', name: 'Proclamação da República', weekday: 'domingo', year: 2026 },
  { date: '2026-11-20', name: 'Dia Nacional de Zumbi e Consciência Negra', weekday: 'sexta-feira', year: 2026 },
  { date: '2026-12-25', name: 'Natal', weekday: 'sexta-feira', year: 2026 },
];

const OCCURRENCES: OccurrenceRecord[] = [
  { code: 2, nature: 'Falta de informação de entrega causando custo de hora parada/reentrega' },
  { code: 3, nature: 'Transportadora não coletou no dia da solicitação' },
  { code: 4, nature: 'Entrega no endereço errado por erro da Transportadora' },
  { code: 10, nature: 'Tempo de espera excedido com carro de rota causando custo de hora parada/reentrega' },
  { code: 14, nature: 'Cubagem cotada vs real divergente causando custo de reajuste no valor do frete' },
  { code: 18, nature: 'Material despachado no dia seguinte resultando 1 dia a mais no prazo (Fiscal)' },
  { code: 22, nature: 'Local de entrega com fila de recebimento gerando nova reentrega sem custo' },
  { code: 23, nature: 'Local de entrega com fila de recebimento gerando nova reentrega com custo' },
];

function getRelativeIsoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const INITIAL_QUOTES: QuoteRecord[] = [
  {
    id: 'q-1',
    code: '26/0001',
    requestDate: '2026-01-05',
    requester: 'ALINE',
    requesterEmail: 'comercial.a@panamedical.com.br',
    paymentMode: 'REMETENTE (CIF)',
    senderCnpj: '65.482.309/0001-00',
    recipientCnpj: '00.942.995/0001-63',
    originCity: 'SÃO PAULO',
    originUf: 'SP',
    destinationCity: 'BRASÍLIA',
    destinationUf: 'DF',
    customerName: 'INSTITUTO DO CANCER INFANTIL E PEDIATRIA ESPECIALIZADA ICIPE',
    preference: 'PREÇO',
    invoiceValue: 2400.0,
    cargoContent: '3 PDS-SO-412 BROCA NSK',
    boxType: 'Caixa de Papelão',
    carrierNote: 'SETOR NOROESTE - BRASÍLIA - DF | A/C CAF | HORÁRIO: SEG A SEX 08H–12H E 14H–17H',
    volumes: [{ id: 'v-101', lengthCm: 36, widthCm: 19, heightCm: 11, weightKg: 0.3 }],
    proposals: [
      { carrierCode: '1', carrierName: '1 - PROGRESSIVA', price: 177.48, days: 3 },
      { carrierCode: '2', carrierName: '2 - TCE', price: 205.0, days: 3 },
      { carrierCode: '3', carrierName: '3 - STARNET', price: 239.5, days: 2 },
      { carrierCode: '7', carrierName: '7 - LOGGICA CARGAS', price: 194.2, days: 3 },
      { carrierCode: '8', carrierName: '8 - AEXLOG', price: 218.0, days: 2 },
    ],
    renegotiationPrice: null,
    winnerCarrierName: '1 - PROGRESSIVA',
    modal: 'RODOVIÁRIO',
    deliveryDays: 3,
    expeditionDate: '2026-01-07',
    exitInvoiceNumber: '63515',
    cteNumber: '162409',
    billedPrice: 177.48,
    monitoringStatus: 'FINALIZADO',
    deliveredFlag: 'SIM',
    occurrenceCode: null,
    occurrenceDetail: '',
  },
  {
    id: 'q-2',
    code: '26/0002',
    requestDate: '2026-01-05',
    requester: 'THOMAS',
    requesterEmail: 'comercial.t@panamedical.com.br',
    paymentMode: 'DESTINATÁRIO (FOB)',
    senderCnpj: '84.694.405/0001-67',
    recipientCnpj: '65.482.309/0001-00',
    originCity: 'JOINVILLE',
    originUf: 'SC',
    destinationCity: 'SÃO PAULO',
    destinationUf: 'SP',
    customerName: 'ASSOCIAÇAO BENEFICENTE EVANGELICA DE JOINVILLE - HOSPITAL DONA HELENA',
    preference: 'OUTROS',
    invoiceValue: 38472.0,
    cargoContent: '33 BROCAS NSK',
    boxType: 'Caixa de Papelão',
    carrierNote: 'COLETA: 2ª A 6ª 08H–11H45 E 13H–15H30 | COTAÇÃO DE RETORNO REFERENTE A RECUSA DA NF 63458',
    volumes: [{ id: 'v-201', lengthCm: 36, widthCm: 18, heightCm: 15, weightKg: 2.4 }],
    proposals: [
      { carrierCode: '1', carrierName: '1 - PROGRESSIVA', price: 489.0, days: 4 },
      { carrierCode: '5', carrierName: '5 - TCE', price: 427.0, days: 3 },
      { carrierCode: '7', carrierName: '7 - LOGGICA CARGAS', price: 462.5, days: 3 },
    ],
    renegotiationPrice: null,
    winnerCarrierName: '5 - TCE',
    modal: 'RODOVIÁRIO',
    deliveryDays: 3,
    expeditionDate: '2026-01-05',
    exitInvoiceNumber: '63561',
    cteNumber: '1019',
    billedPrice: 427.0,
    monitoringStatus: 'FINALIZADO',
    deliveredFlag: 'SIM',
    occurrenceCode: null,
    occurrenceDetail: '',
  },
  {
    id: 'q-3',
    code: '26/0003',
    requestDate: '2026-01-06',
    requester: 'ALINE',
    requesterEmail: 'comercial.a@panamedical.com.br',
    paymentMode: 'REMETENTE (CIF)',
    senderCnpj: '65.482.309/0001-00',
    recipientCnpj: '60.448.040/0001-22',
    originCity: 'SÃO PAULO',
    originUf: 'SP',
    destinationCity: 'BARUERI',
    destinationUf: 'SP',
    customerName: 'HOSPITAL DAS CLINICAS DA FAC DE MED DA UNIV DE SP',
    preference: 'PRAZO',
    invoiceValue: 371280.0,
    cargoContent: '476 BROCAS NSK',
    boxType: 'Iron Case',
    carrierNote: 'TAMBORÉ - BARUERI/SP | GALPÕES AMÉRICA DO SUL E CENTRAL | AGENDADO PARA 08/01 ÀS 10H40 DOCA 01',
    volumes: [
      { id: 'v-301', lengthCm: 40, widthCm: 30, heightCm: 50, weightKg: 5.3 },
      { id: 'v-302', lengthCm: 40, widthCm: 30, heightCm: 50, weightKg: 4.8 },
      { id: 'v-303', lengthCm: 40, widthCm: 30, heightCm: 50, weightKg: 6.3 },
      { id: 'v-304', lengthCm: 35, widthCm: 25, heightCm: 15, weightKg: 9.0 },
    ],
    proposals: [
      { carrierCode: '1', carrierName: '1 - PROGRESSIVA', price: 1072.58, days: 2 },
      { carrierCode: '5', carrierName: '5 - TCE', price: 1063.0, days: 1 },
      { carrierCode: '8', carrierName: '8 - AEXLOG', price: 1190.0, days: 1 },
    ],
    renegotiationPrice: null,
    winnerCarrierName: '5 - TCE',
    modal: 'RODOVIÁRIO',
    deliveryDays: 1,
    expeditionDate: getRelativeIsoDate(-5),
    exitInvoiceNumber: '63534',
    cteNumber: '189',
    billedPrice: 1063.0,
    monitoringStatus: 'COBRAR',
    deliveredFlag: 'NÃO',
    occurrenceCode: 10,
    occurrenceDetail: 'Aguardando janela na Doca 01 conforme agendamento.',
  },
  {
    id: 'q-4',
    code: '26/0004',
    requestDate: '2026-01-09',
    requester: 'VITÓRIA',
    requesterEmail: 'atec.v@panamedical.com.br',
    paymentMode: 'REMETENTE (CIF)',
    senderCnpj: '65.482.309/0001-00',
    recipientCnpj: '60.003.761/0001-29',
    originCity: 'SÃO PAULO',
    originUf: 'SP',
    destinationCity: 'SÃO JOSÉ DO RIO PRETO',
    destinationUf: 'SP',
    customerName: 'FUND FAC REG DE MEDICINA DE SAO JOSE DO RIO PRETO',
    preference: 'PREÇO/PRAZO',
    invoiceValue: 30000.0,
    cargoContent: '01 - GA0109 TRANSDUTOR COMPLETO TR-686 + 01 - FD-491 DETECTOR FETAL',
    boxType: 'Maleta Plastica',
    carrierNote: 'A/C RECEBIMENTO | SEG A QUI 7H30–11H30 E 13H–16H30 | SEX 7H30–11H30 E 13H–15H30 (2 NF-E MESMO DESTINO)',
    volumes: [
      { id: 'v-401', lengthCm: 20, widthCm: 15, heightCm: 15, weightKg: 1.0 },
      { id: 'v-402', lengthCm: 35, widthCm: 25, heightCm: 15, weightKg: 3.5 },
    ],
    proposals: [
      { carrierCode: '1', carrierName: '1 - PROGRESSIVA', price: 208.66, days: 2 },
      { carrierCode: '2', carrierName: '2 - TCE', price: 245.0, days: 2 },
      { carrierCode: '7', carrierName: '7 - LOGGICA CARGAS', price: 229.0, days: 1 },
      { carrierCode: '8', carrierName: '8 - AEXLOG', price: 254.4, days: 1 },
    ],
    renegotiationPrice: 215.0,
    winnerCarrierName: '1 - PROGRESSIVA',
    modal: 'RODOVIÁRIO',
    deliveryDays: 2,
    expeditionDate: getRelativeIsoDate(0),
    exitInvoiceNumber: '63698',
    cteNumber: '163357',
    billedPrice: 242.0,
    monitoringStatus: 'Em ROTA',
    deliveredFlag: 'PENDENTE',
    occurrenceCode: 22,
    occurrenceDetail: 'Destino sinalizado em CNPJ ROSA — fila de recebimento no setor.',
  },
  {
    id: 'q-5',
    code: '26/0005',
    requestDate: '2026-01-12',
    requester: 'KEVIN',
    requesterEmail: 'comercial.k@panamedical.com.br',
    paymentMode: 'REMETENTE (CIF)',
    senderCnpj: '65.482.309/0001-00',
    recipientCnpj: '52.956.901/0001-55',
    originCity: 'SÃO PAULO',
    originUf: 'SP',
    destinationCity: 'ATIBAIA',
    destinationUf: 'SP',
    customerName: 'HOSPITAL NOVO ATIBAIA',
    preference: 'PREÇO',
    invoiceValue: 18950.0,
    cargoContent: '01 - CARDIOTOCÓGRAFO MT-830 + ACESSÓRIOS',
    boxType: 'Caixa de Papelão',
    carrierNote: 'CONFIRMAR TELEFONE DO RECEBEDOR E HORÁRIO ANTES DA SAÍDA (CNPJ ROSA)',
    volumes: [{ id: 'v-501', lengthCm: 42, widthCm: 41, heightCm: 36, weightKg: 11.2 }],
    proposals: [
      { carrierCode: '1', carrierName: '1 - PROGRESSIVA', price: 312.0, days: 2 },
      { carrierCode: '4', carrierName: '4 - AirSupply', price: 485.0, days: 1 },
      { carrierCode: '7', carrierName: '7 - LOGGICA CARGAS', price: 294.5, days: 2 },
    ],
    renegotiationPrice: null,
    winnerCarrierName: '7 - LOGGICA CARGAS',
    modal: 'RODOVIÁRIO',
    deliveryDays: 2,
    expeditionDate: null,
    exitInvoiceNumber: '',
    cteNumber: '',
    billedPrice: null,
    monitoringStatus: 'sem saida',
    deliveredFlag: 'NÃO',
    occurrenceCode: 18,
    occurrenceDetail: 'Aguardando emissão de NF de saída pelo faturamento.',
  },
  {
    id: 'q-6',
    code: '26/0006',
    requestDate: getRelativeIsoDate(-2),
    requester: 'HORACIO',
    requesterEmail: 'comercial.h@panamedical.com.br',
    paymentMode: 'REMETENTE (CIF)',
    senderCnpj: '65.482.309/0001-00',
    recipientCnpj: '00.942.995/0001-63',
    originCity: 'SÃO PAULO',
    originUf: 'SP',
    destinationCity: 'BRASÍLIA',
    destinationUf: 'DF',
    customerName: 'INSTITUTO DO CANCER INFANTIL E PEDIATRIA ESPECIALIZADA ICIPE',
    preference: 'PRAZO',
    invoiceValue: 14200.0,
    cargoContent: '02 - BOMBAS DE INFUSÃO',
    boxType: 'Caixa de Papelão',
    carrierNote: 'ENTREGAR NO SETOR CAF ATÉ 17H',
    volumes: [{ id: 'v-601', lengthCm: 40, widthCm: 30, heightCm: 25, weightKg: 4.8 }],
    proposals: [
      { carrierCode: '1', carrierName: '1 - PROGRESSIVA', price: 210.0, days: 1 },
      { carrierCode: '7', carrierName: '7 - LOGGICA CARGAS', price: 198.0, days: 1 },
    ],
    renegotiationPrice: null,
    winnerCarrierName: '7 - LOGGICA CARGAS',
    modal: 'RODOVIÁRIO',
    deliveryDays: 0,
    expeditionDate: getRelativeIsoDate(0),
    exitInvoiceNumber: '63712',
    cteNumber: '44901',
    billedPrice: 198.0,
    monitoringStatus: 'Em ROTA',
    deliveredFlag: 'PENDENTE',
    occurrenceCode: null,
    occurrenceDetail: '',
  },
];

// ============================================================================
// Funções Auxiliares de Cálculo (Cubagem, Dias Úteis, Formatação BRL)
// ============================================================================

function normalizeCnpj(value: string): string {
  return (value || '').replace(/\D/g, '');
}

function formatCurrencyBrl(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDateBr(isoDate: string | null | undefined): string {
  if (!isoDate) return 'sem saida';
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

function getVolumeCubageM3(v: VolumeItem): number {
  return (v.lengthCm * v.widthCm * v.heightCm) / 1_000_000;
}

function getTotalCubageM3(volumes: VolumeItem[]): number {
  return volumes.reduce((acc, v) => acc + getVolumeCubageM3(v), 0);
}

function getTotalWeightKg(volumes: VolumeItem[]): number {
  return volumes.reduce((acc, v) => acc + (Number(v.weightKg) || 0), 0);
}

function calculateExpectedDeliveryDate(
  expeditionDate: string | null,
  businessDays: number,
  holidays: HolidayItem[]
): string | null {
  if (!expeditionDate) return null;
  const holidaySet = new Set(holidays.map((h) => h.date));
  const parts = expeditionDate.split('-').map(Number);
  if (parts.length !== 3) return null;

  const cursor = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  let remaining = Math.max(0, Math.round(businessDays));

  while (remaining > 0) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const dayOfWeek = cursor.getUTCDay();
    const iso = cursor.toISOString().slice(0, 10);
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidaySet.has(iso)) {
      remaining -= 1;
    }
  }

  return cursor.toISOString().slice(0, 10);
}

function getEffectiveQuotedPrice(quote: QuoteRecord): number | null {
  if (quote.renegotiationPrice !== null && quote.renegotiationPrice > 0) {
    return quote.renegotiationPrice;
  }
  const win = quote.proposals.find((p) => p.carrierName === quote.winnerCarrierName);
  if (win && win.price !== null) return win.price;
  const priced = quote.proposals.filter((p) => p.price !== null).map((p) => p.price as number);
  if (priced.length === 0) return null;
  return Math.min(...priced);
}

function getBillingAudit(quote: QuoteRecord): BillingAudit {
  if (!quote.expeditionDate && quote.billedPrice === null) return 'OFF';
  const quoted = getEffectiveQuotedPrice(quote);
  if (quote.billedPrice === null || quoted === null) return 'OFF';
  return Math.abs(quote.billedPrice - quoted) <= 0.02 ? 'OK' : 'NG';
}

// ============================================================================
// Componente Principal — Torre de Controle Logístico com Menu Lateral
// ============================================================================

export function App() {
  const [activeNav, setActiveNav] = useState<NavSectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Bases operacionais e cadastros mestres
  const [quotes, setQuotes] = useState<QuoteRecord[]>(INITIAL_QUOTES);
  const [requesters, setRequesters] = useState<RequesterItem[]>(INITIAL_REQUESTERS);
  const [clients, setClients] = useState<ClientBuyerItem[]>(INITIAL_CLIENTS);
  const [boxes, setBoxes] = useState<BoxCatalogItem[]>(INITIAL_BOXES);
  const [carriers, setCarriers] = useState<CarrierDirectoryItem[]>(INITIAL_CARRIERS);
  const [holidays, setHolidays] = useState<HolidayItem[]>(INITIAL_HOLIDAYS);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [onlyRosaFilter, setOnlyRosaFilter] = useState<boolean>(false);
  const [selectedQuoteId, setSelectedQuoteId] = useState<string>(INITIAL_QUOTES[3].id);

  // Estado para filtro de foco operacional na Visão Geral
  const [operationalFocus, setOperationalFocus] = useState<
    'ALL' | 'ATTENTION' | 'OVERDUE' | 'DUE_TODAY' | 'IN_ROUTE_COUNTDOWN'
  >('ALL');

  // Modal de Criar / Editar Cotação
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [editingQuoteId, setEditingQuoteId] = useState<string | null>(null);

  // Formulário de Cotação
  const [formCode, setFormCode] = useState('26/0006');
  const [formRequestDate, setFormRequestDate] = useState('2026-01-14');
  const [formRequester, setFormRequester] = useState('ALINE');
  const [formPaymentMode, setFormPaymentMode] = useState<PaymentMode>('REMETENTE (CIF)');
  const [formSenderCnpj, setFormSenderCnpj] = useState('65.482.309/0001-00');
  const [formRecipientCnpj, setFormRecipientCnpj] = useState('52.956.901/0001-55');
  const [formOriginCity, setFormOriginCity] = useState('SÃO PAULO');
  const [formOriginUf, setFormOriginUf] = useState('SP');
  const [formDestCity, setFormDestCity] = useState('ATIBAIA');
  const [formDestUf, setFormDestUf] = useState('SP');
  const [formCustomerName, setFormCustomerName] = useState('HOSPITAL NOVO ATIBAIA');
  const [formPreference, setFormPreference] = useState<PreferenceType>('PREÇO');
  const [formInvoiceValue, setFormInvoiceValue] = useState<number>(15400);
  const [formCargoContent, setFormCargoContent] = useState('02 - TRANSDUTORES DOPPLER + CABOS');
  const [formBoxType, setFormBoxType] = useState('Caixa de Papelão');
  const [formCarrierNote, setFormCarrierNote] = useState(
    'CONFIRMAR HORÁRIO DE RECEBIMENTO NO SETOR CLÍNICO'
  );
  const [formDeliveryDays, setFormDeliveryDays] = useState<number>(2);
  const [formModal, setFormModal] = useState<ModalType>('RODOVIÁRIO');
  const [formExpeditionDate, setFormExpeditionDate] = useState<string>('2026-01-15');
  const [formVolumes, setFormVolumes] = useState<VolumeItem[]>([
    { id: 'fv-1', lengthCm: 36, widthCm: 25, heightCm: 18, weightKg: 3.2 },
  ]);
  const [formProposals, setFormProposals] = useState<CarrierProposal[]>([
    { carrierCode: '1', carrierName: '1 - PROGRESSIVA', price: 245.0, days: 2 },
    { carrierCode: '5', carrierName: '5 - TCE', price: 268.0, days: 2 },
    { carrierCode: '7', carrierName: '7 - LOGGICA CARGAS', price: 239.0, days: 3 },
  ]);

  // Estados de Gerador de E-mail de Cotação
  const [emailQuoteId, setEmailQuoteId] = useState<string>(INITIAL_QUOTES[4].id);
  const [selectedEmailCarriers, setSelectedEmailCarriers] = useState<string[]>([
    '1',
    '2',
    '5',
    '7',
    '8',
  ]);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Estados de Cadastro Rápido / Edição de Solicitante, Cliente, Caixa e Feriado
  const [newRequesterName, setNewRequesterName] = useState('');
  const [newRequesterEmail, setNewRequesterEmail] = useState('');
  const [newRequesterSector, setNewRequesterSector] = useState('COMERCIAL');
  const [newRequesterRole, setNewRequesterRole] = useState('ASS. COMERCIAL');

  const [newClientCnpj, setNewClientCnpj] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientCity, setNewClientCity] = useState('');
  const [newClientUf, setNewClientUf] = useState('SP');
  const [newClientNotes, setNewClientNotes] = useState('');
  const [newClientRosa, setNewClientRosa] = useState(false);
  const [newClientRosaProblem, setNewClientRosaProblem] = useState('FILA DE ESPERA NO RECEBIMENTO');
  const [newClientRosaSolution, setNewClientRosaSolution] = useState('');

  const [newBoxCode, setNewBoxCode] = useState('');
  const [newBoxName, setNewBoxName] = useState('');
  const [newBoxL, setNewBoxL] = useState(30);
  const [newBoxW, setNewBoxW] = useState(20);
  const [newBoxH, setNewBoxH] = useState(15);
  const [newBoxWeight, setNewBoxWeight] = useState(0.5);
  const [boxSupplier] = useState('NETEMBALAGENS');

  const [newHolidayDate, setNewHolidayDate] = useState('2026-07-09');
  const [newHolidayName, setNewHolidayName] = useState('Revolução Constitucionalista (SP)');
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});

  // Mapa rápido de CNPJs ROSA
  const rosaByCnpj = useMemo(() => {
    const map = new Map<string, ClientBuyerItem>();
    clients.forEach((c) => {
      if (c.isRosa) {
        map.set(normalizeCnpj(c.cnpj), c);
      }
    });
    return map;
  }, [clients]);

  // Hoje em formato YYYY-MM-DD para cálculos operacionais diários
  const todayIso = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  // Lista enriquecida de cotações com cálculos
  const enrichedQuotes = useMemo(() => {
    return quotes.map((q) => {
      const totalCubage = getTotalCubageM3(q.volumes);
      const totalWeight = getTotalWeightKg(q.volumes);
      const expectedDate = calculateExpectedDeliveryDate(q.expeditionDate, q.deliveryDays, holidays);
      const effectivePrice = getEffectiveQuotedPrice(q);
      const billingAudit = getBillingAudit(q);
      const rosaMatch = rosaByCnpj.get(normalizeCnpj(q.recipientCnpj));
      const validPrices = q.proposals
        .filter((p) => p.price !== null && p.price > 0)
        .map((p) => p.price as number);
      const lowestPrice = validPrices.length > 0 ? Math.min(...validPrices) : null;
      const highestPrice = validPrices.length > 0 ? Math.max(...validPrices) : null;
      const savingsVsMax =
        lowestPrice !== null && highestPrice !== null ? highestPrice - lowestPrice : 0;

      const isActiveRoute =
        q.deliveredFlag !== 'SIM' &&
        q.monitoringStatus !== 'FINALIZADO' &&
        q.monitoringStatus !== 'INVALIDO';

      const isOverdue =
        isActiveRoute && Boolean(expectedDate) && (expectedDate as string) < todayIso;

      const isDueToday =
        isActiveRoute && Boolean(expectedDate) && (expectedDate as string) === todayIso;

      let daysRemaining: number | null = null;
      let daysOverdue: number | null = null;
      if (isActiveRoute && expectedDate) {
        const todayUtc = Date.parse(`${todayIso}T00:00:00Z`);
        const expectedUtc = Date.parse(`${expectedDate}T00:00:00Z`);
        const diffDays = Math.round((expectedUtc - todayUtc) / 86_400_000);
        if (diffDays < 0) {
          daysOverdue = Math.abs(diffDays);
        } else {
          daysRemaining = diffDays;
        }
      }

      const needsAttention =
        isOverdue ||
        q.monitoringStatus === 'COBRAR' ||
        q.monitoringStatus === 'sem saida' ||
        billingAudit === 'NG' ||
        Boolean(q.occurrenceCode);

      return {
        ...q,
        totalCubage,
        totalWeight,
        expectedDate,
        effectivePrice,
        billingAudit,
        rosaMatch,
        lowestPrice,
        highestPrice,
        savingsVsMax,
        isActiveRoute,
        isOverdue,
        isDueToday,
        daysRemaining,
        daysOverdue,
        needsAttention,
      };
    });
  }, [quotes, holidays, rosaByCnpj, todayIso]);

  // Cotações filtradas
  const filteredQuotes = useMemo(() => {
    return enrichedQuotes.filter((q) => {
      if (statusFilter !== 'ALL' && q.monitoringStatus !== statusFilter) return false;
      if (onlyRosaFilter && !q.rosaMatch) return false;
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        q.code.toLowerCase().includes(term) ||
        q.customerName.toLowerCase().includes(term) ||
        q.destinationCity.toLowerCase().includes(term) ||
        q.destinationUf.toLowerCase().includes(term) ||
        q.requester.toLowerCase().includes(term) ||
        q.winnerCarrierName.toLowerCase().includes(term) ||
        q.exitInvoiceNumber.toLowerCase().includes(term) ||
        q.cteNumber.toLowerCase().includes(term) ||
        q.cargoContent.toLowerCase().includes(term)
      );
    });
  }, [enrichedQuotes, statusFilter, onlyRosaFilter, searchTerm]);

  // Listas de foco operacional para o Dashboard Principal
  const attentionList = useMemo(
    () => enrichedQuotes.filter((q) => q.needsAttention),
    [enrichedQuotes]
  );

  const overdueRoutesList = useMemo(
    () =>
      enrichedQuotes
        .filter((q) => q.isOverdue)
        .sort((a, b) => (b.daysOverdue || 0) - (a.daysOverdue || 0)),
    [enrichedQuotes]
  );

  const dueTodayRoutesList = useMemo(
    () => enrichedQuotes.filter((q) => q.isDueToday),
    [enrichedQuotes]
  );

  const activeCountdownRoutesList = useMemo(
    () =>
      enrichedQuotes
        .filter((q) => q.isActiveRoute && !q.isOverdue && q.daysRemaining !== null)
        .sort((a, b) => (a.daysRemaining || 0) - (b.daysRemaining || 0)),
    [enrichedQuotes]
  );

  // Cotação selecionada para inspeção detalhada
  const selectedQuote = useMemo(() => {
    return (
      enrichedQuotes.find((q) => q.id === selectedQuoteId) || enrichedQuotes[0] || null
    );
  }, [enrichedQuotes, selectedQuoteId]);

  // KPIs consolidados
  const kpis = useMemo(() => {
    const totalQuotes = enrichedQuotes.length;
    const inRouteCount = enrichedQuotes.filter((q) => q.monitoringStatus === 'Em ROTA').length;
    const cobrarCount = enrichedQuotes.filter((q) => q.monitoringStatus === 'COBRAR').length;
    const noExitCount = enrichedQuotes.filter((q) => q.monitoringStatus === 'sem saida').length;
    const finishedCount = enrichedQuotes.filter((q) => q.monitoringStatus === 'FINALIZADO').length;
    const rosaAlertsCount = enrichedQuotes.filter((q) => Boolean(q.rosaMatch)).length;
    const ngBillingCount = enrichedQuotes.filter((q) => q.billingAudit === 'NG').length;

    const totalQuotedSpend = enrichedQuotes.reduce(
      (acc, q) => acc + (q.effectivePrice || 0),
      0
    );
    const totalBilledSpend = enrichedQuotes.reduce(
      (acc, q) => acc + (q.billedPrice || 0),
      0
    );
    const totalCargoValue = enrichedQuotes.reduce((acc, q) => acc + (q.invoiceValue || 0), 0);

    return {
      totalQuotes,
      inRouteCount,
      cobrarCount,
      noExitCount,
      finishedCount,
      rosaAlertsCount,
      ngBillingCount,
      totalQuotedSpend,
      totalBilledSpend,
      totalCargoValue,
    };
  }, [enrichedQuotes]);

  // Itens do menu lateral agrupados por área funcional
  const navGroups: Array<{
    title: string;
    items: Array<{
      id: NavSectionId;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: string;
      badgeTone?: 'amber' | 'rose' | 'indigo';
    }>;
  }> = [
    {
      title: 'Operação',
      items: [
        { id: 'overview', label: 'Visão Geral / KPIs', icon: LayoutDashboard },
        { id: 'quote-email', label: 'Nova Cotação & Disparo', icon: Send },
        {
          id: 'monitoring',
          label: 'Monitoramento de Entregas',
          icon: ClipboardCheck,
          badge: String(kpis.inRouteCount + kpis.cobrarCount + kpis.noExitCount),
          badgeTone: 'amber',
        },
      ],
    },
    {
      title: 'Cadastros',
      items: [
        { id: 'carriers', label: 'Transportadoras', icon: Building2 },
        { id: 'requesters', label: 'Solicitantes / Vendedores', icon: Users },
        {
          id: 'clients',
          label: 'Clientes & CNPJ ROSA',
          icon: ShieldAlert,
          badge: String(clients.filter((c) => c.isRosa).length),
          badgeTone: 'rose',
        },
        { id: 'boxes-holidays', label: 'Caixas & Feriados', icon: Package },
      ],
    },
    {
      title: 'Inteligência',
      items: [{ id: 'reports', label: 'Relatórios & Análises', icon: BarChart3 }],
    },
  ];

  // Cotação selecionada para gerar e-mail às transportadoras
  const emailQuote = useMemo(() => {
    return quotes.find((q) => q.id === emailQuoteId) || quotes[0];
  }, [quotes, emailQuoteId]);

  const emailClientRosa = useMemo(() => {
    if (!emailQuote) return undefined;
    return rosaByCnpj.get(normalizeCnpj(emailQuote.recipientCnpj));
  }, [emailQuote, rosaByCnpj]);

  const generatedEmailText = useMemo(() => {
    if (!emailQuote) return '';
    const totalCub = getTotalCubageM3(emailQuote.volumes);
    const totalKg = getTotalWeightKg(emailQuote.volumes);
    const volLines = emailQuote.volumes
      .map(
        (v, idx) =>
          `  • Vol ${idx + 1}: ${v.lengthCm}cm (C) x ${v.widthCm}cm (L) x ${v.heightCm}cm (A) | Peso: ${v.weightKg} kg | Cubagem: ${getVolumeCubageM3(
            v
          ).toFixed(4)} m³`
      )
      .join('\n');

    const chosenCarriers = carriers.filter((c) => selectedEmailCarriers.includes(c.code));
    const toEmails = chosenCarriers.map((c) => c.defaultEmails).join('; ');

    return [
      `PARA (Transportadoras): ${toEmails || 'Selecione ao menos uma transportadora'}`,
      `CC: ${emailQuote.requesterEmail}; logistica@empresa.com.br`,
      `ASSUNTO: COTAÇÃO DE FRETE [${emailQuote.code}] - ${emailQuote.destinationCity}/${emailQuote.destinationUf} - ${emailQuote.paymentMode}`,
      ``,
      `Prezados, bom dia / boa tarde.`,
      `Solicitamos cotação de frete (${emailQuote.modal}) conforme dados abaixo:`,
      ``,
      `• Cotação: ${emailQuote.code} | Data: ${formatDateBr(emailQuote.requestDate)}`,
      `• Solicitante: ${emailQuote.requester} (${emailQuote.requesterEmail})`,
      `• Modalidade: ${emailQuote.paymentMode}`,
      `• Origem: ${emailQuote.originCity}/${emailQuote.originUf} (CNPJ: ${emailQuote.senderCnpj})`,
      `• Destino: ${emailQuote.customerName} — ${emailQuote.destinationCity}/${emailQuote.destinationUf} (CNPJ: ${emailQuote.recipientCnpj})`,
      `• Preferência: ${emailQuote.preference} | Valor da NF: ${formatCurrencyBrl(emailQuote.invoiceValue)}`,
      `• Mercadoria / Conteúdo: ${emailQuote.cargoContent}`,
      `• Embalagem Referência: ${emailQuote.boxType}`,
      `• Volumes (${emailQuote.volumes.length} vol | Peso Total: ${totalKg.toFixed(
        2
      )} kg | Cubagem Total: ${totalCub.toFixed(4)} m³):`,
      volLines,
      emailQuote.carrierNote ? `• Observações Operacionais: ${emailQuote.carrierNote}` : '',
      emailClientRosa
        ? `⚠️ ATENÇÃO CNPJ ROSA (${emailClientRosa.rosaProblem}): ${emailClientRosa.rosaSolution}`
        : '',
      ``,
      `Favor informar: VALOR DO FRETE (R$), PRAZO DE ENTREGA (dias úteis) e validade da cotação.`,
      `Atenciosamente,`,
      `Logística / Torre de Controle`,
    ]
      .filter(Boolean)
      .join('\n');
  }, [emailQuote, carriers, selectedEmailCarriers, emailClientRosa]);

  // ==========================================================================
  // Ações de Manipulação de Cotações, Cadastros e Exportação CSV
  // ==========================================================================

  function openNewQuoteModal() {
    const nextNum = String(quotes.length + 1).padStart(4, '0');
    setEditingQuoteId(null);
    setFormCode(`26/${nextNum}`);
    setFormRequestDate('2026-01-14');
    setFormRequester('ALINE');
    setFormPaymentMode('REMETENTE (CIF)');
    setFormSenderCnpj('65.482.309/0001-00');
    setFormRecipientCnpj('52.956.901/0001-55');
    setFormOriginCity('SÃO PAULO');
    setFormOriginUf('SP');
    setFormDestCity('ATIBAIA');
    setFormDestUf('SP');
    setFormCustomerName('HOSPITAL NOVO ATIBAIA');
    setFormPreference('PREÇO');
    setFormInvoiceValue(12500);
    setFormCargoContent('01 - EQUIPAMENTO MÉDICO + ACESSÓRIOS');
    setFormBoxType('Caixa de Papelão');
    setFormCarrierNote('CONFIRMAR HORÁRIO DE RECEBIMENTO');
    setFormDeliveryDays(2);
    setFormModal('RODOVIÁRIO');
    setFormExpeditionDate('2026-01-15');
    setFormVolumes([{ id: `fv-${Date.now()}`, lengthCm: 40, widthCm: 30, heightCm: 20, weightKg: 4.5 }]);
    setFormProposals([
      { carrierCode: '1', carrierName: '1 - PROGRESSIVA', price: 220.0, days: 2 },
      { carrierCode: '5', carrierName: '5 - TCE', price: 240.0, days: 2 },
      { carrierCode: '7', carrierName: '7 - LOGGICA CARGAS', price: 215.0, days: 3 },
    ]);
    setIsQuoteModalOpen(true);
  }

  function openEditQuoteModal(quote: QuoteRecord) {
    setEditingQuoteId(quote.id);
    setFormCode(quote.code);
    setFormRequestDate(quote.requestDate);
    setFormRequester(quote.requester);
    setFormPaymentMode(quote.paymentMode);
    setFormSenderCnpj(quote.senderCnpj);
    setFormRecipientCnpj(quote.recipientCnpj);
    setFormOriginCity(quote.originCity);
    setFormOriginUf(quote.originUf);
    setFormDestCity(quote.destinationCity);
    setFormDestUf(quote.destinationUf);
    setFormCustomerName(quote.customerName);
    setFormPreference(quote.preference);
    setFormInvoiceValue(quote.invoiceValue);
    setFormCargoContent(quote.cargoContent);
    setFormBoxType(quote.boxType);
    setFormCarrierNote(quote.carrierNote);
    setFormDeliveryDays(quote.deliveryDays);
    setFormModal(quote.modal);
    setFormExpeditionDate(quote.expeditionDate || '');
    setFormVolumes(quote.volumes.map((v) => ({ ...v })));
    setFormProposals(quote.proposals.map((p) => ({ ...p })));
    setIsQuoteModalOpen(true);
  }

  function handleSaveQuote(e: React.FormEvent) {
    e.preventDefault();
    const requesterObj = requesters.find((r) => r.name === formRequester);
    const validProposals = formProposals.filter((p) => p.price !== null && p.price > 0);
    const bestProposal =
      validProposals.length > 0
        ? [...validProposals].sort((a, b) => (a.price as number) - (b.price as number))[0]
        : null;

    if (editingQuoteId) {
      setQuotes((prev) =>
        prev.map((q) => {
          if (q.id !== editingQuoteId) return q;
          return {
            ...q,
            code: formCode.trim() || q.code,
            requestDate: formRequestDate,
            requester: formRequester,
            requesterEmail: requesterObj?.email || q.requesterEmail,
            paymentMode: formPaymentMode,
            senderCnpj: formSenderCnpj,
            recipientCnpj: formRecipientCnpj,
            originCity: formOriginCity.toUpperCase(),
            originUf: formOriginUf.toUpperCase(),
            destinationCity: formDestCity.toUpperCase(),
            destinationUf: formDestUf.toUpperCase(),
            customerName: formCustomerName.toUpperCase(),
            preference: formPreference,
            invoiceValue: Number(formInvoiceValue) || 0,
            cargoContent: formCargoContent,
            boxType: formBoxType,
            carrierNote: formCarrierNote,
            deliveryDays: Number(formDeliveryDays) || 1,
            modal: formModal,
            expeditionDate: formExpeditionDate ? formExpeditionDate : null,
            volumes: formVolumes,
            proposals: formProposals,
            winnerCarrierName: bestProposal ? bestProposal.carrierName : q.winnerCarrierName,
          };
        })
      );
      setSelectedQuoteId(editingQuoteId);
    } else {
      const newId = `q-${Date.now()}`;
      const created: QuoteRecord = {
        id: newId,
        code: formCode.trim() || `26/${String(quotes.length + 1).padStart(4, '0')}`,
        requestDate: formRequestDate,
        requester: formRequester,
        requesterEmail: requesterObj?.email || 'comercial@empresa.com.br',
        paymentMode: formPaymentMode,
        senderCnpj: formSenderCnpj,
        recipientCnpj: formRecipientCnpj,
        originCity: formOriginCity.toUpperCase(),
        originUf: formOriginUf.toUpperCase(),
        destinationCity: formDestCity.toUpperCase(),
        destinationUf: formDestUf.toUpperCase(),
        customerName: formCustomerName.toUpperCase(),
        preference: formPreference,
        invoiceValue: Number(formInvoiceValue) || 0,
        cargoContent: formCargoContent,
        boxType: formBoxType,
        carrierNote: formCarrierNote,
        volumes: formVolumes,
        proposals: formProposals,
        renegotiationPrice: null,
        winnerCarrierName: bestProposal ? bestProposal.carrierName : '1 - PROGRESSIVA',
        modal: formModal,
        deliveryDays: Number(formDeliveryDays) || 1,
        expeditionDate: formExpeditionDate ? formExpeditionDate : null,
        exitInvoiceNumber: '',
        cteNumber: '',
        billedPrice: null,
        monitoringStatus: formExpeditionDate ? 'Em ROTA' : 'sem saida',
        deliveredFlag: 'PENDENTE',
        occurrenceCode: null,
        occurrenceDetail: '',
      };
      setQuotes((prev) => [created, ...prev]);
      setSelectedQuoteId(newId);
      setEmailQuoteId(newId);
    }

    setIsQuoteModalOpen(false);
  }

  function handleUpdateMonitoring(
    quoteId: string,
    patch: Partial<
      Pick<
        QuoteRecord,
        | 'monitoringStatus'
        | 'deliveredFlag'
        | 'expeditionDate'
        | 'exitInvoiceNumber'
        | 'cteNumber'
        | 'billedPrice'
        | 'occurrenceCode'
        | 'occurrenceDetail'
        | 'winnerCarrierName'
        | 'renegotiationPrice'
      >
    >
  ) {
    setQuotes((prev) =>
      prev.map((q) => {
        if (q.id !== quoteId) return q;
        const updated = { ...q, ...patch };
        if (patch.deliveredFlag === 'SIM' && !patch.monitoringStatus) {
          updated.monitoringStatus = 'FINALIZADO';
        }
        return updated;
      })
    );
  }

  function handleAddRequester(e: React.FormEvent) {
    e.preventDefault();
    if (!newRequesterName.trim()) return;
    const maxCode = requesters.reduce((m, r) => Math.max(m, r.code), 0);
    const item: RequesterItem = {
      id: `sol-${Date.now()}`,
      code: maxCode + 1,
      name: newRequesterName.trim().toUpperCase(),
      email: newRequesterEmail.trim() || 'comercial@empresa.com.br',
      sector: newRequesterSector,
      sectorCategory: `${newRequesterSector} A`,
      roleTitle: newRequesterRole.trim().toUpperCase() || 'ANALISTA',
      active: true,
    };
    setRequesters((prev) => [...prev, item]);
    setNewRequesterName('');
    setNewRequesterEmail('');
  }

  function handleAddClient(e: React.FormEvent) {
    e.preventDefault();
    if (!newClientName.trim() || !newClientCnpj.trim()) return;
    const item: ClientBuyerItem = {
      id: `cli-${Date.now()}`,
      cnpj: newClientCnpj.trim(),
      name: newClientName.trim().toUpperCase(),
      uf: newClientUf.trim().toUpperCase() || 'SP',
      city: newClientCity.trim().toUpperCase() || 'SÃO PAULO',
      receivingNotes: newClientNotes.trim() || 'Confirmar horário de recebimento.',
      isRosa: newClientRosa,
      rosaProblem: newClientRosa ? newClientRosaProblem : '',
      rosaSolution: newClientRosa
        ? newClientRosaSolution || 'Solicitar telefone, horário e setor do recebedor.'
        : '',
    };
    setClients((prev) => [item, ...prev]);
    setNewClientCnpj('');
    setNewClientName('');
    setNewClientCity('');
    setNewClientNotes('');
    setNewClientRosa(false);
    setNewClientRosaSolution('');
  }

  function handleToggleRosaClient(clientId: string) {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const nextRosa = !c.isRosa;
        return {
          ...c,
          isRosa: nextRosa,
          rosaProblem: nextRosa ? c.rosaProblem || 'FILA DE ESPERA NO RECEBIMENTO' : '',
          rosaSolution: nextRosa
            ? c.rosaSolution ||
              'Na elaboração da cotação pedir para o solicitante informar telefone do recebedor, horário e setor responsável.'
            : '',
        };
      })
    );
  }

  function handleAddBox(e: React.FormEvent) {
    e.preventDefault();
    if (!newBoxName.trim()) return;
    const item: BoxCatalogItem = {
      id: `box-${Date.now()}`,
      code: newBoxCode.trim().toUpperCase() || `CX-${boxes.length + 1}`,
      name: newBoxName.trim(),
      lengthCm: Number(newBoxL) || 10,
      widthCm: Number(newBoxW) || 10,
      heightCm: Number(newBoxH) || 10,
      weightKg: Number(newBoxWeight) || 0.2,
      supplier: boxSupplier,
      valid: 'S',
    };
    setBoxes((prev) => [...prev, item]);
    setNewBoxCode('');
    setNewBoxName('');
  }

  function handleAddHoliday(e: React.FormEvent) {
    e.preventDefault();
    if (!newHolidayDate || !newHolidayName.trim()) return;
    const dt = new Date(`${newHolidayDate}T12:00:00Z`);
    const weekday = dt.toLocaleDateString('pt-BR', { weekday: 'long', timeZone: 'UTC' });
    const year = dt.getUTCFullYear();
    setHolidays((prev) =>
      [...prev, { date: newHolidayDate, name: newHolidayName.trim(), weekday, year }].sort((a, b) =>
        a.date.localeCompare(b.date)
      )
    );
    setNewHolidayName('');
  }

  function handleExportCsv() {
    const headers = [
      'Cotacao',
      'Data_Solicitacao',
      'Solicitante',
      'Modalidade',
      'Destino_Cidade',
      'UF',
      'Cliente',
      'CNPJ_ROSA',
      'Valor_NF',
      'Volumes',
      'Peso_Kg',
      'Cubagem_m3',
      'Transportadora_Vencedora',
      'Frete_Cotado',
      'Frete_Faturado',
      'Auditoria_Fatura',
      'Prazo_Dias_Uteis',
      'Data_Saida',
      'Previsao_Entrega',
      'NF_Saida',
      'CTe',
      'Status_Monitoramento',
      'Entregue',
      'Cod_Ocorrencia',
    ];

    const rows = enrichedQuotes.map((q) => [
      q.code,
      q.requestDate,
      q.requester,
      q.paymentMode,
      q.destinationCity,
      q.destinationUf,
      `"${q.customerName.replace(/"/g, '""')}"`,
      q.rosaMatch ? 'SIM' : 'NAO',
      q.invoiceValue.toFixed(2),
      q.volumes.length,
      q.totalWeight.toFixed(2),
      q.totalCubage.toFixed(4),
      `"${q.winnerCarrierName.replace(/"/g, '""')}"`,
      q.effectivePrice !== null ? q.effectivePrice.toFixed(2) : '',
      q.billedPrice !== null ? q.billedPrice.toFixed(2) : '',
      q.billingAudit,
      q.deliveryDays,
      q.expeditionDate || '',
      q.expectedDate || '',
      q.exitInvoiceNumber,
      q.cteNumber,
      q.monitoringStatus,
      q.deliveredFlag,
      q.occurrenceCode ?? '',
    ]);

    const csvContent = [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'controle-cotacao-2026-torre-logistica.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleCopyEmail() {
    navigator.clipboard?.writeText(generatedEmailText);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  }

  const activeNavMeta = useMemo(() => {
    for (const group of navGroups) {
      const found = group.items.find((item) => item.id === activeNav);
      if (found) return { ...found, groupTitle: group.title };
    }
    return { id: 'overview', label: 'Visão Geral / KPIs', groupTitle: 'Operação' };
  }, [activeNav, navGroups]);

  // ==========================================================================
  // Renderização Principal com Sidebar Fixa à Esquerda
  // ==========================================================================

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Overlay Mobile para Sidebar */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/75 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Barra Lateral Fixa de Navegação */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-800 bg-slate-900/95 transition-all duration-200 lg:static ${
          sidebarCollapsed ? 'w-20' : 'w-72'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Topo da Sidebar: Marca + Botão Recolher */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-4 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-950/60">
              <Truck className="h-5 w-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-white">
                  Torre Logística
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  Controle de Cotação 2026
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
            className="hidden lg:flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-800/70 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex lg:hidden h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Links de Navegação Agrupados */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navGroups.map((group) => (
            <div key={group.title}>
              {!sidebarCollapsed && (
                <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  const badgeClasses =
                    item.badgeTone === 'rose'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : item.badgeTone === 'indigo'
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30';

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.id);
                        setMobileMenuOpen(false);
                      }}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`w-full flex items-center ${
                        sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                      } py-2.5 rounded-xl text-sm font-medium transition ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-950'
                          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-white' : 'text-slate-400'
                          }`}
                        />
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </span>

                      {!sidebarCollapsed && item.badge && (
                        <span
                          className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : badgeClasses
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Rodapé da Sidebar */}
        <div className="border-t border-slate-800 p-3">
          {!sidebarCollapsed ? (
            <div className="rounded-xl bg-slate-950/70 border border-slate-800/90 p-3 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Base Operacional Ativa</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>
              <p className="mt-1 font-medium text-slate-200">
                {quotes.length} cotações • {kpis.rosaAlertsCount} alertas CNPJ ROSA
              </p>
            </div>
          ) : (
            <div className="flex justify-center py-1" title="Base Operacional Ativa">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
          )}
        </div>
      </aside>

      {/* Área Principal à Direita da Sidebar */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Barra Superior Compacta */}
        <header className="sticky top-0 z-20 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                aria-label="Abrir menu"
              >
                <LayoutDashboard className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  {activeNavMeta.groupTitle}
                </p>
                <h1 className="truncate text-base sm:text-lg font-bold text-white">
                  {activeNavMeta.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Exportar CSV</span>
              </button>
              <button
                type="button"
                onClick={openNewQuoteModal}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition shadow-sm shadow-indigo-950"
              >
                <Plus className="h-4 w-4" />
                <span>Nova Cotação</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-6 space-y-6">
          {/* =====================================================================
              ABA 1: VISÃO GERAL / KPIs (Foco em Atenção, Atraso, Hoje e Dias Restantes)
             ===================================================================== */}
          {activeNav === 'overview' && (
            <div className="space-y-6">
              {/* 4 Cartões de Foco Operacional Imediato */}
              <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setOperationalFocus((prev) => (prev === 'ATTENTION' ? 'ALL' : 'ATTENTION'))
                  }
                  className={`text-left rounded-2xl border p-4 transition ${
                    operationalFocus === 'ATTENTION'
                      ? 'border-amber-400 bg-amber-950/35 ring-1 ring-amber-400/50'
                      : 'border-slate-800 bg-slate-900/80 hover:border-amber-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                      Demandam Atenção
                    </span>
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-white">{attentionList.length}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Ocorrências, sem saída, cobrar ou divergência NG
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOperationalFocus((prev) => (prev === 'OVERDUE' ? 'ALL' : 'OVERDUE'))
                  }
                  className={`text-left rounded-2xl border p-4 transition ${
                    operationalFocus === 'OVERDUE'
                      ? 'border-rose-400 bg-rose-950/35 ring-1 ring-rose-400/50'
                      : 'border-slate-800 bg-slate-900/80 hover:border-rose-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                      Em Rota Acima do Prazo
                    </span>
                    <Clock className="h-4 w-4 text-rose-400" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-white">{overdueRoutesList.length}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Entregas vencidas aguardando conclusão
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOperationalFocus((prev) => (prev === 'DUE_TODAY' ? 'ALL' : 'DUE_TODAY'))
                  }
                  className={`text-left rounded-2xl border p-4 transition ${
                    operationalFocus === 'DUE_TODAY'
                      ? 'border-sky-400 bg-sky-950/35 ring-1 ring-sky-400/50'
                      : 'border-slate-800 bg-slate-900/80 hover:border-sky-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                      Entrega Prevista Hoje
                    </span>
                    <Calendar className="h-4 w-4 text-sky-400" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-white">{dueTodayRoutesList.length}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Programados para finalizar hoje ({formatDateBr(todayIso)})
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOperationalFocus((prev) =>
                      prev === 'IN_ROUTE_COUNTDOWN' ? 'ALL' : 'IN_ROUTE_COUNTDOWN'
                    )
                  }
                  className={`text-left rounded-2xl border p-4 transition ${
                    operationalFocus === 'IN_ROUTE_COUNTDOWN'
                      ? 'border-indigo-400 bg-indigo-950/35 ring-1 ring-indigo-400/50'
                      : 'border-slate-800 bg-slate-900/80 hover:border-indigo-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                      Em Rota (Dias Restantes)
                    </span>
                    <Truck className="h-4 w-4 text-indigo-400" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-white">
                    {activeCountdownRoutesList.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Contagem regressiva até a previsão de entrega
                  </p>
                </button>
              </section>

              {/* Painel Dedicado: Rotas em Atraso, Entregas de Hoje e Contagem Regressiva */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Fretes que Demandam Atenção & Rotas em Andamento
                    </h2>
                    <p className="text-xs text-slate-400">
                      Acompanhamento de atrasos, entregas do dia e dias restantes para finalizar.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {operationalFocus !== 'ALL' && (
                      <button
                        type="button"
                        onClick={() => setOperationalFocus('ALL')}
                        className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
                      >
                        Mostrar todos os blocos
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveNav('monitoring')}
                      className="rounded-lg bg-indigo-600/20 border border-indigo-500/40 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-600/30"
                    >
                      Abrir monitoramento
                    </button>
                  </div>
                </div>

                {/* 1. Em Rota Acima do Prazo */}
                {(operationalFocus === 'ALL' || operationalFocus === 'OVERDUE') && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300">
                        Em Rota Acima do Prazo ({overdueRoutesList.length})
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        Ordenado por maior atraso
                      </span>
                    </div>

                    {overdueRoutesList.length === 0 ? (
                      <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 px-4 py-3 text-xs text-slate-400">
                        Nenhuma rota em atraso no momento.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                        {overdueRoutesList.map((q) => (
                          <div
                            key={`overdue-${q.id}`}
                            onClick={() => {
                              setSelectedQuoteId(q.id);
                              setActiveNav('monitoring');
                            }}
                            className="cursor-pointer rounded-xl border border-rose-500/35 bg-rose-950/20 p-3.5 hover:border-rose-400/60 transition"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-mono text-xs font-bold text-rose-200">
                                  {q.code}
                                </span>
                                <span className="ml-2 text-xs text-slate-400">
                                  NF {q.exitInvoiceNumber || '—'}
                                </span>
                              </div>
                              <span className="rounded-full bg-rose-500/25 border border-rose-400/40 px-2.5 py-0.5 text-[11px] font-bold text-rose-200">
                                {q.daysOverdue} {q.daysOverdue === 1 ? 'dia' : 'dias'} de atraso
                              </span>
                            </div>
                            <p className="mt-1.5 truncate text-sm font-semibold text-white">
                              {q.customerName}
                            </p>
                            <p className="text-xs text-slate-300">
                              {q.destinationCity}/{q.destinationUf} • {q.winnerCarrierName}
                            </p>
                            <div className="mt-2.5 flex items-center justify-between border-t border-rose-500/20 pt-2 text-[11px] text-rose-200/90">
                              <span>Previsto: {formatDateBr(q.expectedDate)}</span>
                              <span>Status: {q.monitoringStatus}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Entrega Prevista Hoje */}
                {(operationalFocus === 'ALL' || operationalFocus === 'DUE_TODAY') && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                        Entrega Prevista Hoje ({dueTodayRoutesList.length})
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        Data alvo: {formatDateBr(todayIso)}
                      </span>
                    </div>

                    {dueTodayRoutesList.length === 0 ? (
                      <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 px-4 py-3 text-xs text-slate-400">
                        Nenhuma entrega com previsão para hoje.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                        {dueTodayRoutesList.map((q) => (
                          <div
                            key={`today-${q.id}`}
                            onClick={() => {
                              setSelectedQuoteId(q.id);
                              setActiveNav('monitoring');
                            }}
                            className="cursor-pointer rounded-xl border border-sky-500/35 bg-sky-950/20 p-3.5 hover:border-sky-400/60 transition"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-mono text-xs font-bold text-sky-200">
                                  {q.code}
                                </span>
                                <span className="ml-2 text-xs text-slate-400">
                                  NF {q.exitInvoiceNumber || '—'}
                                </span>
                              </div>
                              <span className="rounded-full bg-sky-500/25 border border-sky-400/40 px-2.5 py-0.5 text-[11px] font-bold text-sky-200">
                                Vence hoje
                              </span>
                            </div>
                            <p className="mt-1.5 truncate text-sm font-semibold text-white">
                              {q.customerName}
                            </p>
                            <p className="text-xs text-slate-300">
                              {q.destinationCity}/{q.destinationUf} • {q.winnerCarrierName}
                            </p>
                            <div className="mt-2.5 flex items-center justify-between border-t border-sky-500/20 pt-2 text-[11px] text-sky-200/90">
                              <span>Saída: {formatDateBr(q.expeditionDate)}</span>
                              <span>Status: {q.monitoringStatus}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. Em Rota — Contagem Regressiva de Dias Restantes */}
                {(operationalFocus === 'ALL' || operationalFocus === 'IN_ROUTE_COUNTDOWN') && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                        Em Rota — Dias Restantes ({activeCountdownRoutesList.length})
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        Contagem regressiva até a data prevista
                      </span>
                    </div>

                    {activeCountdownRoutesList.length === 0 ? (
                      <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 px-4 py-3 text-xs text-slate-400">
                        Nenhuma rota ativa em contagem regressiva.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                        {activeCountdownRoutesList.map((q) => (
                          <div
                            key={`countdown-${q.id}`}
                            onClick={() => {
                              setSelectedQuoteId(q.id);
                              setActiveNav('monitoring');
                            }}
                            className="cursor-pointer rounded-xl border border-indigo-500/30 bg-slate-950/70 p-3.5 hover:border-indigo-400/60 transition"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-mono text-xs font-bold text-indigo-300">
                                  {q.code}
                                </span>
                                <span className="ml-2 text-xs text-slate-400">
                                  NF {q.exitInvoiceNumber || '—'}
                                </span>
                              </div>
                              <span className="rounded-full bg-indigo-500/20 border border-indigo-400/35 px-2.5 py-0.5 text-[11px] font-bold text-indigo-200">
                                {q.daysRemaining === 0
                                  ? 'Último dia'
                                  : `Faltam ${q.daysRemaining} ${
                                      q.daysRemaining === 1 ? 'dia' : 'dias'
                                    }`}
                              </span>
                            </div>
                            <p className="mt-1.5 truncate text-sm font-semibold text-white">
                              {q.customerName}
                            </p>
                            <p className="text-xs text-slate-400">
                              {q.destinationCity}/{q.destinationUf} • {q.winnerCarrierName}
                            </p>
                            <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2 text-[11px] text-slate-300">
                              <span>Previsto: {formatDateBr(q.expectedDate)}</span>
                              {q.rosaMatch && (
                                <span className="font-semibold text-rose-300">CNPJ ROSA</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. Outros Itens que Demandam Atenção (Cobrar, Sem Saída, Divergência NG, Ocorrência) */}
                {operationalFocus === 'ATTENTION' && (
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Todos os Registros que Demandam Atenção ({attentionList.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                      {attentionList.map((q) => (
                        <div
                          key={`att-${q.id}`}
                          onClick={() => {
                            setSelectedQuoteId(q.id);
                            setActiveNav('monitoring');
                          }}
                          className="cursor-pointer rounded-xl border border-amber-500/30 bg-slate-950/70 p-3.5 hover:border-amber-400/60 transition"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-amber-300">
                              {q.code}
                            </span>
                            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                              {q.isOverdue
                                ? `${q.daysOverdue}d atraso`
                                : q.monitoringStatus}
                            </span>
                          </div>
                          <p className="mt-1.5 truncate text-sm font-semibold text-white">
                            {q.customerName}
                          </p>
                          <p className="text-xs text-slate-400">
                            {q.destinationCity}/{q.destinationUf} • {q.winnerCarrierName}
                          </p>
                          <p className="mt-2 text-[11px] text-amber-200/90 truncate">
                            {q.occurrenceDetail ||
                              `Auditoria fatura: ${q.billingAudit} • Saída: ${formatDateBr(
                                q.expeditionDate
                              )}`}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Resumo Financeiro e Operacional */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-xs text-slate-400">Frete Cotado / Vencedor</p>
                  <p className="mt-1 text-xl font-bold text-white">
                    {formatCurrencyBrl(kpis.totalQuotedSpend)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {kpis.totalQuotes} cotações registradas na base
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-xs text-slate-400">Frete Faturado (CT-e)</p>
                  <p className="mt-1 text-xl font-bold text-white">
                    {formatCurrencyBrl(kpis.totalBilledSpend)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {kpis.ngBillingCount} divergências (NG) de cobrança
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-xs text-slate-400">Valor Total em Mercadorias (NF)</p>
                  <p className="mt-1 text-xl font-bold text-white">
                    {formatCurrencyBrl(kpis.totalCargoValue)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {kpis.finishedCount} entregas finalizadas
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-xs text-slate-400">Alertas CNPJ ROSA Ativos</p>
                  <p className="mt-1 text-xl font-bold text-rose-300">{kpis.rosaAlertsCount}</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Exigem confirmação de recebedor/janela
                  </p>
                </div>
              </section>

              {/* Tabela Resumo de Cotações e Rotas */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
                <div className="p-4 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Controle Consolidado de Cotações & Rotas
                    </h2>
                    <p className="text-xs text-slate-400">
                      Clique em qualquer linha para inspecionar volumes, propostas e SLA.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Buscar cotação, cliente, NF..."
                        className="rounded-lg border border-slate-700 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="ALL">Todos os status</option>
                      <option value="Em ROTA">Em ROTA</option>
                      <option value="COBRAR">COBRAR</option>
                      <option value="sem saida">sem saida</option>
                      <option value="FINALIZADO">FINALIZADO</option>
                      <option value="VALIDA">VALIDA</option>
                      <option value="INVALIDO">INVALIDO</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setOnlyRosaFilter((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        onlyRosaFilter
                          ? 'border-rose-500 bg-rose-950/60 text-rose-200'
                          : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                      <span>CNPJ ROSA</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-400">
                        <th className="py-3 px-3">Cotação</th>
                        <th className="py-3 px-3">Solicitante</th>
                        <th className="py-3 px-3">Destino / Cliente</th>
                        <th className="py-3 px-3">Carga / Peso / m³</th>
                        <th className="py-3 px-3">Vencedora / Frete</th>
                        <th className="py-3 px-3">Saída / Previsão</th>
                        <th className="py-3 px-3">Prazo / Situação</th>
                        <th className="py-3 px-3 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {filteredQuotes.map((q) => {
                        const isSelected = selectedQuote?.id === q.id;
                        return (
                          <tr
                            key={q.id}
                            onClick={() => setSelectedQuoteId(q.id)}
                            className={`cursor-pointer transition ${
                              isSelected ? 'bg-indigo-950/30' : 'hover:bg-slate-800/40'
                            }`}
                          >
                            <td className="py-3 px-3 font-mono font-semibold text-indigo-300 whitespace-nowrap">
                              {q.code}
                              <div className="text-[10px] font-sans font-normal text-slate-500">
                                {formatDateBr(q.requestDate)}
                              </div>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="font-semibold text-slate-200">{q.requester}</span>
                              <div className="text-[10px] text-slate-400">{q.paymentMode}</div>
                            </td>
                            <td className="py-3 px-3 max-w-[260px]">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-semibold text-white">
                                  {q.customerName}
                                </span>
                                {q.rosaMatch && (
                                  <span className="shrink-0 rounded bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                                    ROSA
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {q.destinationCity}/{q.destinationUf}
                              </div>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap text-slate-300">
                              <div>
                                {q.volumes.length} vol • {q.totalWeight.toFixed(2)} kg
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {q.totalCubage.toFixed(4)} m³ • NF {formatCurrencyBrl(q.invoiceValue)}
                              </div>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="font-medium text-emerald-300">
                                {q.winnerCarrierName}
                              </div>
                              <div className="text-slate-200 font-semibold">
                                {formatCurrencyBrl(q.effectivePrice)}
                              </div>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap text-slate-300">
                              <div>Saída: {formatDateBr(q.expeditionDate)}</div>
                              <div className="text-[11px] text-slate-400">
                                Prev: {formatDateBr(q.expectedDate)} ({q.deliveryDays}d)
                              </div>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  q.isOverdue
                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                    : q.isDueToday
                                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                                    : q.monitoringStatus === 'FINALIZADO'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : q.monitoringStatus === 'COBRAR'
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-indigo-500/20 text-indigo-300'
                                }`}
                              >
                                {q.isOverdue
                                  ? `Atrasado (${q.daysOverdue}d)`
                                  : q.isDueToday
                                  ? 'Vence Hoje'
                                  : q.isActiveRoute && q.daysRemaining !== null
                                  ? `${q.monitoringStatus} • ${q.daysRemaining}d`
                                  : q.monitoringStatus}
                              </span>
                            </td>
                            <td
                              className="py-3 px-3 text-right whitespace-nowrap"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => openEditQuoteModal(q)}
                                className="rounded-lg border border-slate-700 bg-slate-800/80 p-1.5 text-slate-300 hover:text-white hover:border-slate-500"
                                title="Editar cotação"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Detalhe da Cotação Selecionada */}
              {selectedQuote && (
                <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div>
                      <span className="font-mono text-xs font-bold text-indigo-300">
                        COTAÇÃO {selectedQuote.code}
                      </span>
                      <h3 className="text-base font-bold text-white">
                        {selectedQuote.customerName} ({selectedQuote.destinationCity}/
                        {selectedQuote.destinationUf})
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEmailQuoteId(selectedQuote.id);
                          setActiveNav('quote-email');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Gerar E-mail</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditQuoteModal(selectedQuote)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Editar Cotação</span>
                      </button>
                    </div>
                  </div>

                  {selectedQuote.rosaMatch && (
                    <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3.5 text-xs text-rose-200">
                      <p className="font-bold uppercase">
                        Alerta CNPJ ROSA — {selectedQuote.rosaMatch.rosaProblem}
                      </p>
                      <p className="mt-1 text-rose-100/90">
                        {selectedQuote.rosaMatch.rosaSolution}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-1.5">
                      <p className="font-bold uppercase tracking-wider text-slate-400">
                        Carga & Cubagem
                      </p>
                      <p className="text-slate-200">
                        <span className="text-slate-400">Mercadoria:</span>{' '}
                        {selectedQuote.cargoContent}
                      </p>
                      <p className="text-slate-200">
                        <span className="text-slate-400">Embalagem:</span> {selectedQuote.boxType}
                      </p>
                      <p className="text-slate-200">
                        <span className="text-slate-400">Total:</span>{' '}
                        {selectedQuote.volumes.length} vol •{' '}
                        {selectedQuote.totalWeight.toFixed(2)} kg •{' '}
                        {selectedQuote.totalCubage.toFixed(4)} m³
                      </p>
                      {selectedQuote.carrierNote && (
                        <p className="pt-1 text-amber-200/90">
                          Obs: {selectedQuote.carrierNote}
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-2">
                      <p className="font-bold uppercase tracking-wider text-slate-400">
                        Propostas das Transportadoras
                      </p>
                      <div className="space-y-1.5">
                        {selectedQuote.proposals.map((p) => {
                          const isWin = p.carrierName === selectedQuote.winnerCarrierName;
                          return (
                            <div
                              key={`${selectedQuote.id}-${p.carrierCode}-${p.carrierName}`}
                              className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 ${
                                isWin
                                  ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-200'
                                  : 'bg-slate-900 text-slate-300'
                              }`}
                            >
                              <span className="font-medium">
                                {p.carrierName} {p.days ? `(${p.days}d)` : ''}
                              </span>
                              <span className="font-semibold">
                                {formatCurrencyBrl(p.price)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-1.5">
                      <p className="font-bold uppercase tracking-wider text-slate-400">
                        Expedição, SLA & Auditoria
                      </p>
                      <p className="text-slate-200">
                        <span className="text-slate-400">NF Saída:</span>{' '}
                        {selectedQuote.exitInvoiceNumber || '—'} |{' '}
                        <span className="text-slate-400">CT-e:</span>{' '}
                        {selectedQuote.cteNumber || '—'}
                      </p>
                      <p className="text-slate-200">
                        <span className="text-slate-400">Saída:</span>{' '}
                        {formatDateBr(selectedQuote.expeditionDate)} →{' '}
                        <span className="text-slate-400">Previsto:</span>{' '}
                        {formatDateBr(selectedQuote.expectedDate)}
                      </p>
                      <p className="text-slate-200">
                        <span className="text-slate-400">Cotado:</span>{' '}
                        {formatCurrencyBrl(selectedQuote.effectivePrice)} |{' '}
                        <span className="text-slate-400">Faturado:</span>{' '}
                        {formatCurrencyBrl(selectedQuote.billedPrice)} (
                        <span
                          className={
                            selectedQuote.billingAudit === 'OK'
                              ? 'text-emerald-300 font-bold'
                              : selectedQuote.billingAudit === 'NG'
                              ? 'text-rose-300 font-bold'
                              : 'text-slate-400'
                          }
                        >
                          {selectedQuote.billingAudit}
                        </span>
                        )
                      </p>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* =====================================================================
              ABA 2: NOVA COTAÇÃO & DISPARO DE E-MAIL
             ===================================================================== */}
          {activeNav === 'quote-email' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Gerador de E-mail de Cotação
                    </h2>
                    <p className="text-xs text-slate-400">
                      Selecione a cotação e as transportadoras para montar o disparo.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewQuoteModal}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Nova</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Cotação Base
                  </label>
                  <select
                    value={emailQuoteId}
                    onChange={(e) => setEmailQuoteId(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  >
                    {quotes.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.code} — {q.customerName} ({q.destinationCity}/{q.destinationUf})
                      </option>
                    ))}
                  </select>
                </div>

                {emailClientRosa && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                    <p className="font-bold">⚠️ Destino em CNPJ ROSA</p>
                    <p className="mt-1">{emailClientRosa.rosaSolution}</p>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-300">
                      Transportadoras ({selectedEmailCarriers.length} selecionadas)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedEmailCarriers((prev) =>
                          prev.length === carriers.length
                            ? []
                            : carriers.filter((c) => c.active).map((c) => c.code)
                        )
                      }
                      className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                      {selectedEmailCarriers.length === carriers.length
                        ? 'Desmarcar todas'
                        : 'Selecionar ativas'}
                    </button>
                  </div>

                  <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
                    {carriers.map((c) => {
                      const checked = selectedEmailCarriers.includes(c.code);
                      return (
                        <label
                          key={c.code}
                          className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-xs cursor-pointer transition ${
                            checked
                              ? 'border-indigo-500/50 bg-indigo-950/25 text-white'
                              : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedEmailCarriers((prev) =>
                                prev.includes(c.code)
                                  ? prev.filter((x) => x !== c.code)
                                  : [...prev, c.code]
                              )
                            }
                            className="mt-0.5 rounded border-slate-600 bg-slate-900 text-indigo-600"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold truncate">{c.name}</span>
                              {!c.active && (
                                <span className="text-[10px] text-rose-400">Inativa</span>
                              )}
                            </div>
                            <p className="truncate text-[11px] text-slate-400">
                              {c.defaultEmails}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">Prévia do E-mail</h3>
                    <p className="text-xs text-slate-400">
                      Pronto para copiar ou abrir no cliente de e-mail padrão.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{copiedEmail ? 'Copiado!' : 'Copiar texto'}</span>
                    </button>
                    <a
                      href={`mailto:?subject=${encodeURIComponent(
                        `Cotação de Frete ${emailQuote?.code || ''} - ${
                          emailQuote?.destinationCity || ''
                        }`
                      )}&body=${encodeURIComponent(generatedEmailText)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      <span>Abrir no E-mail</span>
                    </a>
                  </div>
                </div>

                <pre className="flex-1 whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200 overflow-x-auto">
                  {generatedEmailText}
                </pre>
              </div>
            </div>
          )}

          {/* =====================================================================
              ABA 3: MONITORAMENTO DE ENTREGAS, SLA & OCORRÊNCIAS
             ===================================================================== */}
          {activeNav === 'monitoring' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Monitoramento de Rotas, Prazo Útil & Auditoria de CT-e
                  </h2>
                  <p className="text-xs text-slate-400">
                    Atualize data de saída, NF, CT-e, valor faturado, status e ocorrências.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-slate-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200"
                  >
                    <option value="ALL">Todos os status</option>
                    <option value="Em ROTA">Em ROTA</option>
                    <option value="COBRAR">COBRAR</option>
                    <option value="sem saida">sem saida</option>
                    <option value="FINALIZADO">FINALIZADO</option>
                    <option value="VALIDA">VALIDA</option>
                    <option value="INVALIDO">INVALIDO</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {filteredQuotes.map((q) => (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 transition ${
                      q.isOverdue
                        ? 'border-rose-500/40 bg-rose-950/15'
                        : q.isDueToday
                        ? 'border-sky-500/40 bg-sky-950/15'
                        : 'border-slate-800 bg-slate-900/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-800/80">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-indigo-300">
                            {q.code}
                          </span>
                          <span className="text-sm font-bold text-white">{q.customerName}</span>
                          {q.rosaMatch && (
                            <span className="rounded-full bg-rose-500/20 border border-rose-500/40 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                              CNPJ ROSA
                            </span>
                          )}
                          {q.isOverdue && (
                            <span className="rounded-full bg-rose-500/25 border border-rose-400/50 px-2.5 py-0.5 text-[11px] font-bold text-rose-200">
                              {q.daysOverdue} {q.daysOverdue === 1 ? 'dia' : 'dias'} acima do prazo
                            </span>
                          )}
                          {q.isDueToday && (
                            <span className="rounded-full bg-sky-500/25 border border-sky-400/50 px-2.5 py-0.5 text-[11px] font-bold text-sky-200">
                              Entrega prevista hoje
                            </span>
                          )}
                          {q.isActiveRoute && !q.isOverdue && !q.isDueToday && q.daysRemaining !== null && (
                            <span className="rounded-full bg-indigo-500/20 border border-indigo-400/40 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-200">
                              Faltam {q.daysRemaining}{' '}
                              {q.daysRemaining === 1 ? 'dia' : 'dias'}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          {q.destinationCity}/{q.destinationUf} • Solicitante: {q.requester} •
                          Transportadora: <strong className="text-slate-200">{q.winnerCarrierName}</strong> •
                          Prazo: {q.deliveryDays}d úteis • Previsto:{' '}
                          <strong className="text-slate-200">{formatDateBr(q.expectedDate)}</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                            q.billingAudit === 'OK'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : q.billingAudit === 'NG'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          Fatura: {q.billingAudit}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Data de Saída
                        </label>
                        <input
                          type="date"
                          value={q.expeditionDate || ''}
                          onChange={(e) =>
                            handleUpdateMonitoring(q.id, {
                              expeditionDate: e.target.value ? e.target.value : null,
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">NF de Saída</label>
                        <input
                          type="text"
                          value={q.exitInvoiceNumber}
                          onChange={(e) =>
                            handleUpdateMonitoring(q.id, { exitInvoiceNumber: e.target.value })
                          }
                          placeholder="Ex: 63700"
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">CT-e</label>
                        <input
                          type="text"
                          value={q.cteNumber}
                          onChange={(e) =>
                            handleUpdateMonitoring(q.id, { cteNumber: e.target.value })
                          }
                          placeholder="Número CT-e"
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Valor Faturado (R$)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={q.billedPrice ?? ''}
                          onChange={(e) =>
                            handleUpdateMonitoring(q.id, {
                              billedPrice: e.target.value === '' ? null : Number(e.target.value),
                            })
                          }
                          placeholder={q.effectivePrice ? String(q.effectivePrice) : '0.00'}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Status</label>
                        <select
                          value={q.monitoringStatus}
                          onChange={(e) =>
                            handleUpdateMonitoring(q.id, {
                              monitoringStatus: e.target.value as MonitoringStatus,
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                        >
                          <option value="VALIDA">VALIDA</option>
                          <option value="Em ROTA">Em ROTA</option>
                          <option value="COBRAR">COBRAR</option>
                          <option value="FINALIZADO">FINALIZADO</option>
                          <option value="INVALIDO">INVALIDO</option>
                          <option value="sem saida">sem saida</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Entregue</label>
                        <select
                          value={q.deliveredFlag}
                          onChange={(e) =>
                            handleUpdateMonitoring(q.id, {
                              deliveredFlag: e.target.value as 'SIM' | 'NÃO' | 'PENDENTE',
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                        >
                          <option value="PENDENTE">PENDENTE</option>
                          <option value="SIM">SIM</option>
                          <option value="NÃO">NÃO</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Código de Ocorrência
                        </label>
                        <select
                          value={q.occurrenceCode ?? ''}
                          onChange={(e) =>
                            handleUpdateMonitoring(q.id, {
                              occurrenceCode:
                                e.target.value === '' ? null : Number(e.target.value),
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                        >
                          <option value="">Sem ocorrência</option>
                          {OCCURRENCES.map((occ) => (
                            <option key={occ.code} value={occ.code}>
                              {occ.code} — {occ.nature}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Detalhe / Tratativa Operacional
                        </label>
                        <input
                          type="text"
                          value={q.occurrenceDetail}
                          onChange={(e) =>
                            handleUpdateMonitoring(q.id, { occurrenceDetail: e.target.value })
                          }
                          placeholder="Registre cobrança de frete, agendamento, fila ou observação..."
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =====================================================================
              ABA 4: TRANSPORTADORAS & PORTAIS DE RASTREIO
             ===================================================================== */}
          {activeNav === 'carriers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {carriers.map((c) => {
                const showPass = Boolean(revealedPasswords[c.code]);
                return (
                  <div
                    key={c.code}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-white">{c.name}</h3>
                        <p className="text-[11px] text-slate-400 break-all">{c.defaultEmails}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCarriers((prev) =>
                            prev.map((item) =>
                              item.code === c.code ? { ...item, active: !item.active } : item
                            )
                          )
                        }
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          c.active
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {c.active ? 'Ativa' : 'Inativa'}
                      </button>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      {c.sectorContacts.map((sc, i) => (
                        <div
                          key={`${c.code}-sc-${i}`}
                          className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/70 px-2.5 py-1.5 border border-slate-800/80"
                        >
                          <span className="font-semibold text-indigo-300">{sc.sector}</span>
                          <span className="text-slate-300 truncate">{sc.person}</span>
                          <span className="text-slate-400 shrink-0">{sc.contact}</span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">
                          Login: <strong className="text-slate-200">{c.portalLogin}</strong> |
                          Senha:{' '}
                          <strong className="text-slate-200">
                            {showPass ? 'Operacional#2026' : c.portalPassword}
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedPasswords((prev) => ({
                              ...prev,
                              [c.code]: !prev[c.code],
                            }))
                          }
                          className="text-slate-400 hover:text-white"
                          title="Alternar visualização"
                        >
                          {showPass ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <p className="text-[11px] text-amber-200/85">{c.loginHint}</p>
                      <a
                        href={c.trackingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 pt-1 text-indigo-400 hover:text-indigo-300 font-medium"
                      >
                        <span>Abrir portal de rastreio</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* =====================================================================
              ABA 5: SOLICITANTES / VENDEDORES
             ===================================================================== */}
          {activeNav === 'requesters' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddRequester}
                className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3 h-fit"
              >
                <h2 className="text-sm font-bold text-white">Novo Solicitante</h2>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Nome</label>
                  <input
                    type="text"
                    value={newRequesterName}
                    onChange={(e) => setNewRequesterName(e.target.value)}
                    placeholder="Ex: LUCAS"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={newRequesterEmail}
                    onChange={(e) => setNewRequesterEmail(e.target.value)}
                    placeholder="nome@empresa.com.br"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Setor</label>
                    <select
                      value={newRequesterSector}
                      onChange={(e) => setNewRequesterSector(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="COMERCIAL">COMERCIAL</option>
                      <option value="ATEC">ATEC</option>
                      <option value="ADM">ADM</option>
                      <option value="ALMOXARIFADO">ALMOXARIFADO</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Cargo</label>
                    <input
                      type="text"
                      value={newRequesterRole}
                      onChange={(e) => setNewRequesterRole(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Adicionar Solicitante
                </button>
              </form>

              <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] uppercase text-slate-400">
                      <th className="py-3 px-3">Cód</th>
                      <th className="py-3 px-3">Nome</th>
                      <th className="py-3 px-3">Setor / Cargo</th>
                      <th className="py-3 px-3">E-mail</th>
                      <th className="py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {requesters.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-800/30">
                        <td className="py-2.5 px-3 font-mono text-slate-400">{r.code}</td>
                        <td className="py-2.5 px-3 font-bold text-white">{r.name}</td>
                        <td className="py-2.5 px-3 text-slate-300">
                          {r.sectorCategory} • {r.roleTitle}
                        </td>
                        <td className="py-2.5 px-3 text-indigo-300">{r.email}</td>
                        <td className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() =>
                              setRequesters((prev) =>
                                prev.map((item) =>
                                  item.id === r.id ? { ...item, active: !item.active } : item
                                )
                              )
                            }
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              r.active
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {r.active ? 'Ativo' : 'Inativo'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =====================================================================
              ABA 6: CLIENTES & ALERTA CNPJ ROSA
             ===================================================================== */}
          {activeNav === 'clients' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddClient}
                className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3 h-fit"
              >
                <h2 className="text-sm font-bold text-white">Cadastrar Cliente / Destino</h2>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">CNPJ</label>
                  <input
                    type="text"
                    value={newClientCnpj}
                    onChange={(e) => setNewClientCnpj(e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Razão Social / Nome</label>
                  <input
                    type="text"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    placeholder="HOSPITAL / CLÍNICA / COMPRADOR"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-xs text-slate-400 mb-1">Cidade</label>
                    <input
                      type="text"
                      value={newClientCity}
                      onChange={(e) => setNewClientCity(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">UF</label>
                    <input
                      type="text"
                      maxLength={2}
                      value={newClientUf}
                      onChange={(e) => setNewClientUf(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white uppercase"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Regras de Recebimento
                  </label>
                  <textarea
                    rows={2}
                    value={newClientNotes}
                    onChange={(e) => setNewClientNotes(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <label className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/20 p-2.5 text-xs text-rose-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newClientRosa}
                    onChange={(e) => setNewClientRosa(e.target.checked)}
                    className="rounded border-rose-500 bg-slate-900"
                  />
                  <span className="font-semibold">Marcar como CNPJ ROSA (restrição/fila)</span>
                </label>
                {newClientRosa && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={newClientRosaProblem}
                      onChange={(e) => setNewClientRosaProblem(e.target.value)}
                      placeholder="Problema recorrente"
                      className="w-full rounded-lg border border-rose-500/40 bg-slate-950 px-3 py-1.5 text-xs text-white"
                    />
                    <textarea
                      rows={2}
                      value={newClientRosaSolution}
                      onChange={(e) => setNewClientRosaSolution(e.target.value)}
                      placeholder="Ação preventiva na cotação/expedição"
                      className="w-full rounded-lg border border-rose-500/40 bg-slate-950 px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Salvar Cliente
                </button>
              </form>

              <div className="lg:col-span-8 space-y-3">
                {clients.map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-2xl border p-4 ${
                      c.isRosa
                        ? 'border-rose-500/40 bg-rose-950/15'
                        : 'border-slate-800 bg-slate-900/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-slate-400">{c.cnpj}</span>
                          {c.isRosa && (
                            <span className="rounded-full bg-rose-500/25 border border-rose-400/50 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                              CNPJ ROSA
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 text-sm font-bold text-white">{c.name}</h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3" />
                          {c.city}/{c.uf}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleRosaClient(c.id)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                          c.isRosa
                            ? 'border-rose-500/40 bg-rose-950/50 text-rose-200 hover:bg-rose-900/50'
                            : 'border-slate-700 bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {c.isRosa ? 'Remover ROSA' : 'Marcar ROSA'}
                      </button>
                    </div>

                    <p className="mt-2.5 text-xs text-slate-300">{c.receivingNotes}</p>

                    {c.isRosa && (
                      <div className="mt-3 rounded-xl border border-rose-500/30 bg-slate-950/60 p-3 text-xs space-y-1">
                        <p className="font-bold text-rose-300">Problema: {c.rosaProblem}</p>
                        <p className="text-rose-100/90">Tratativa: {c.rosaSolution}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =====================================================================
              ABA 7: CAIXAS / EMBALAGENS & FERIADOS 2026
             ===================================================================== */}
          {activeNav === 'boxes-holidays' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <form
                  onSubmit={handleAddBox}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3"
                >
                  <h2 className="text-sm font-bold text-white">
                    Catálogo de Caixas & Embalagens
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
                    <input
                      type="text"
                      value={newBoxCode}
                      onChange={(e) => setNewBoxCode(e.target.value)}
                      placeholder="Código"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                    />
                    <input
                      type="text"
                      value={newBoxName}
                      onChange={(e) => setNewBoxName(e.target.value)}
                      placeholder="Descrição"
                      className="col-span-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                    />
                    <input
                      type="number"
                      value={newBoxL}
                      onChange={(e) => setNewBoxL(Number(e.target.value))}
                      placeholder="C (cm)"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                    />
                    <input
                      type="number"
                      value={newBoxW}
                      onChange={(e) => setNewBoxW(Number(e.target.value))}
                      placeholder="L (cm)"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                    />
                    <input
                      type="number"
                      value={newBoxH}
                      onChange={(e) => setNewBoxH(Number(e.target.value))}
                      placeholder="A (cm)"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">Tara (kg):</span>
                      <input
                        type="number"
                        step="0.05"
                        value={newBoxWeight}
                        onChange={(e) => setNewBoxWeight(Number(e.target.value))}
                        className="w-24 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-lg bg-indigo-600 px-3.5 py-1.5 font-semibold text-white hover:bg-indigo-500"
                    >
                      Adicionar Embalagem
                    </button>
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] uppercase text-slate-400">
                        <th className="py-2.5 px-3">Código</th>
                        <th className="py-2.5 px-3">Embalagem</th>
                        <th className="py-2.5 px-3">Dimensões (cm)</th>
                        <th className="py-2.5 px-3">Cubagem</th>
                        <th className="py-2.5 px-3">Tara</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {boxes.map((b) => {
                        const cub = (b.lengthCm * b.widthCm * b.heightCm) / 1_000_000;
                        return (
                          <tr key={b.id}>
                            <td className="py-2.5 px-3 font-mono text-indigo-300">{b.code}</td>
                            <td className="py-2.5 px-3 font-semibold text-white">{b.name}</td>
                            <td className="py-2.5 px-3 text-slate-300">
                              {b.lengthCm} × {b.widthCm} × {b.heightCm}
                            </td>
                            <td className="py-2.5 px-3 text-slate-300">{cub.toFixed(4)} m³</td>
                            <td className="py-2.5 px-3 text-slate-300">{b.weightKg} kg</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <form
                  onSubmit={handleAddHoliday}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3"
                >
                  <h2 className="text-sm font-bold text-white">Feriados (Cálculo de SLA)</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <input
                      type="date"
                      value={newHolidayDate}
                      onChange={(e) => setNewHolidayDate(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                    />
                    <input
                      type="text"
                      value={newHolidayName}
                      onChange={(e) => setNewHolidayName(e.target.value)}
                      placeholder="Nome do feriado"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-indigo-600 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    Adicionar Feriado
                  </button>
                </form>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 divide-y divide-slate-800/70 max-h-[420px] overflow-y-auto">
                  {holidays.map((h) => (
                    <div
                      key={`${h.date}-${h.name}`}
                      className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-mono font-semibold text-indigo-300">
                          {formatDateBr(h.date)}
                        </span>
                        <span className="ml-2 text-slate-400">({h.weekday})</span>
                        <p className="font-medium text-white">{h.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setHolidays((prev) =>
                            prev.filter((item) => !(item.date === h.date && item.name === h.name))
                          )
                        }
                        className="text-slate-500 hover:text-rose-400"
                        title="Remover feriado"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              ABA 8: RELATÓRIOS & ANÁLISES
             ===================================================================== */}
          {activeNav === 'reports' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4 text-indigo-400" />
                    <span>Relatórios & Indicadores Operacionais</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Consolidado de cotações, prazos, ocorrências e exportação em CSV.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  <Download className="h-4 w-4" />
                  <span>Baixar CSV Completo</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Desempenho por Transportadora na Base
                  </h3>
                  {carriers.map((c) => {
                    const wonQuotes = enrichedQuotes.filter(
                      (q) => q.winnerCarrierName === c.name
                    );
                    const totalWonValue = wonQuotes.reduce(
                      (acc, item) => acc + (item.effectivePrice || 0),
                      0
                    );
                    return (
                      <div
                        key={c.code}
                        className="flex items-center justify-between rounded-xl bg-slate-950/60 border border-slate-800/80 px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-white">{c.name}</p>
                          <p className="text-[11px] text-slate-400">
                            {wonQuotes.length} {wonQuotes.length === 1 ? 'frete' : 'fretes'}
                          </p>
                        </div>
                        <span className="font-semibold text-emerald-300">
                          {formatCurrencyBrl(totalWonValue)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Tabela de Códigos de Ocorrência
                  </h3>
                  {OCCURRENCES.map((occ) => (
                    <div
                      key={occ.code}
                      className="rounded-xl bg-slate-950/60 border border-slate-800/80 px-3 py-2 text-xs"
                    >
                      <span className="font-mono font-bold text-amber-300">Cód. {occ.code}:</span>{' '}
                      <span className="text-slate-200">{occ.nature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* =======================================================================
          MODAL DE CRIAR / EDITAR COTAÇÃO
         ======================================================================= */}
      {isQuoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveQuote}
            className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 p-5 space-y-4 my-auto max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white">
                {editingQuoteId ? `Editar Cotação ${formCode}` : 'Nova Cotação de Frete'}
              </h2>
              <button
                type="button"
                onClick={() => setIsQuoteModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Código</label>
                <input
                  type="text"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Data Solicitação</label>
                <input
                  type="date"
                  value={formRequestDate}
                  onChange={(e) => setFormRequestDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Solicitante</label>
                <select
                  value={formRequester}
                  onChange={(e) => setFormRequester(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                >
                  {requesters.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Cliente / Destino</label>
                <input
                  type="text"
                  value={formCustomerName}
                  onChange={(e) => setFormCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">CNPJ Destinatário</label>
                <input
                  type="text"
                  value={formRecipientCnpj}
                  onChange={(e) => setFormRecipientCnpj(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Origem Cidade</label>
                <input
                  type="text"
                  value={formOriginCity}
                  onChange={(e) => setFormOriginCity(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Origem UF</label>
                <input
                  type="text"
                  maxLength={2}
                  value={formOriginUf}
                  onChange={(e) => setFormOriginUf(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white uppercase"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Destino Cidade</label>
                <input
                  type="text"
                  value={formDestCity}
                  onChange={(e) => setFormDestCity(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Destino UF</label>
                <input
                  type="text"
                  maxLength={2}
                  value={formDestUf}
                  onChange={(e) => setFormDestUf(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Modalidade</label>
                <select
                  value={formPaymentMode}
                  onChange={(e) => setFormPaymentMode(e.target.value as PaymentMode)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  <option value="REMETENTE (CIF)">REMETENTE (CIF)</option>
                  <option value="DESTINATÁRIO (FOB)">DESTINATÁRIO (FOB)</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Preferência</label>
                <select
                  value={formPreference}
                  onChange={(e) => setFormPreference(e.target.value as PreferenceType)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  <option value="PREÇO">PREÇO</option>
                  <option value="PRAZO">PRAZO</option>
                  <option value="PREÇO/PRAZO">PREÇO/PRAZO</option>
                  <option value="OUTROS">OUTROS</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Prazo (dias úteis)</label>
                <input
                  type="number"
                  min={0}
                  value={formDeliveryDays}
                  onChange={(e) => setFormDeliveryDays(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Valor NF (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formInvoiceValue}
                  onChange={(e) => setFormInvoiceValue(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">CNPJ Remetente</label>
                <input
                  type="text"
                  value={formSenderCnpj}
                  onChange={(e) => setFormSenderCnpj(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Modal</label>
                <select
                  value={formModal}
                  onChange={(e) => setFormModal(e.target.value as ModalType)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  <option value="RODOVIÁRIO">RODOVIÁRIO</option>
                  <option value="AÉREO">AÉREO</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Data de Saída</label>
                <input
                  type="date"
                  value={formExpeditionDate}
                  onChange={(e) => setFormExpeditionDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Conteúdo / Mercadoria</label>
                <input
                  type="text"
                  value={formCargoContent}
                  onChange={(e) => setFormCargoContent(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Embalagem</label>
                <select
                  value={formBoxType}
                  onChange={(e) => setFormBoxType(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                >
                  {boxes.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name} ({b.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-slate-400 mb-1">Observação para Transportadora</label>
              <input
                type="text"
                value={formCarrierNote}
                onChange={(e) => setFormCarrierNote(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
              />
            </div>

            {/* Volumes */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-300">
                  Volumes ({formVolumes.length}) — Total:{' '}
                  {getTotalCubageM3(formVolumes).toFixed(4)} m³ |{' '}
                  {getTotalWeightKg(formVolumes).toFixed(2)} kg
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFormVolumes((prev) => [
                      ...prev,
                      {
                        id: `fv-${Date.now()}-${prev.length}`,
                        lengthCm: 36,
                        widthCm: 18,
                        heightCm: 10,
                        weightKg: 1.0,
                      },
                    ])
                  }
                  className="text-indigo-400 hover:text-indigo-300 font-semibold"
                >
                  + Adicionar volume
                </button>
              </div>
              {formVolumes.map((v, idx) => (
                <div key={v.id} className="grid grid-cols-5 gap-2 items-center">
                  <input
                    type="number"
                    value={v.lengthCm}
                    onChange={(e) =>
                      setFormVolumes((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, lengthCm: Number(e.target.value) } : item
                        )
                      )
                    }
                    placeholder="C (cm)"
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-white"
                  />
                  <input
                    type="number"
                    value={v.widthCm}
                    onChange={(e) =>
                      setFormVolumes((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, widthCm: Number(e.target.value) } : item
                        )
                      )
                    }
                    placeholder="L (cm)"
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-white"
                  />
                  <input
                    type="number"
                    value={v.heightCm}
                    onChange={(e) =>
                      setFormVolumes((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, heightCm: Number(e.target.value) } : item
                        )
                      )
                    }
                    placeholder="A (cm)"
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-white"
                  />
                  <input
                    type="number"
                    step="0.05"
                    value={v.weightKg}
                    onChange={(e) =>
                      setFormVolumes((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, weightKg: Number(e.target.value) } : item
                        )
                      )
                    }
                    placeholder="Peso (kg)"
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-white"
                  />
                  {formVolumes.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setFormVolumes((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-rose-400 hover:text-rose-300 justify-self-center"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Valores Cotados por Transportadora */}
            <div className="space-y-2 text-xs">
              <span className="font-semibold text-slate-300">Valores Cotados (R$)</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {formProposals.map((p, idx) => (
                  <div
                    key={`${p.carrierCode}-${p.carrierName}`}
                    className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 space-y-1"
                  >
                    <span className="font-medium text-slate-300 block truncate">
                      {p.carrierName}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={p.price ?? ''}
                      onChange={(e) =>
                        setFormProposals((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  price: e.target.value === '' ? null : Number(e.target.value),
                                }
                              : item
                          )
                        )
                      }
                      placeholder="Valor R$"
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setIsQuoteModalOpen(false)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500"
              >
                Salvar Cotação
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;