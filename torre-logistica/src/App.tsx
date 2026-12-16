import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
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
  Mail,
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
    { carrierCode: '5', carrierName: '5 - TCE', price: 262.5, days: 2 },
    { carrierCode: '7', carrierName: '7 - LOGGICA CARGAS', price: 238.9, days: 2 },
    { carrierCode: '8', carrierName: '8 - AEXLOG', price: 289.0, days: 1 },
  ]);
  const [formRenegotiation, setFormRenegotiation] = useState<string>('');
  const [formWinner, setFormWinner] = useState<string>('7 - LOGGICA CARGAS');

  // Gerador de E-mail
  const [emailQuoteId, setEmailQuoteId] = useState<string>(INITIAL_QUOTES[3].id);
  const [selectedCarrierCodes, setSelectedCarrierCodes] = useState<string[]>(['1', '2', '5', '7', '8']);
  const [includeRequesterCopy, setIncludeRequesterCopy] = useState<boolean>(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Monitoramento & Drawer de Portal
  const [activePortalDrawerQuoteId, setActivePortalDrawerQuoteId] = useState<string | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  // Cadastros: Transportadoras
  const [carrierSearch, setCarrierSearch] = useState('');
  const [carrierStatusFilter, setCarrierStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [newCarrierCode, setNewCarrierCode] = useState('');
  const [newCarrierName, setNewCarrierName] = useState('');
  const [newCarrierEmails, setNewCarrierEmails] = useState('');
  const [newCarrierPerson, setNewCarrierPerson] = useState('');
  const [newCarrierContact, setNewCarrierContact] = useState('');
  const [newCarrierTrackingUrl, setNewCarrierTrackingUrl] = useState('');
  const [newCarrierLogin, setNewCarrierLogin] = useState('');
  const [newCarrierPassword, setNewCarrierPassword] = useState('');
  const [newCarrierHint, setNewCarrierHint] = useState('');

  // Cadastros: Solicitantes / Vendedores
  const [reqSearch, setReqSearch] = useState('');
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqSector, setReqSector] = useState('COMERCIAL');
  const [reqCategory, setReqCategory] = useState('COMERCIAL A');
  const [reqRoleTitle, setReqRoleTitle] = useState('ASS. COMERCIAL');

  // Cadastros: Clientes & CNPJ ROSA
  const [cliSearch, setCliSearch] = useState('');
  const [cliCnpj, setCliCnpj] = useState('');
  const [cliName, setCliName] = useState('');
  const [cliUf, setCliUf] = useState('SP');
  const [cliCity, setCliCity] = useState('');
  const [cliNotes, setCliNotes] = useState('');
  const [cliIsRosa, setCliIsRosa] = useState(false);
  const [cliRosaProblem, setCliRosaProblem] = useState('FILA DE ESPERA NO RECEBIMENTO');
  const [cliRosaSolution, setCliRosaSolution] = useState('');

  // Cadastros: Caixas & Feriados
  const [boxName, setBoxName] = useState('');
  const [boxCode, setBoxCode] = useState('');
  const [boxL, setBoxL] = useState('40');
  const [boxC, setBoxC] = useState('30');
  const [boxA, setBoxA] = useState('20');
  const [boxWeight, setBoxWeight] = useState('1.2');
  const [boxSupplier, setBoxSupplier] = useState('NETEMBALAGENS');

  const [newHolidayDate, setNewHolidayDate] = useState('2026-07-09');
  const [newHolidayName, setNewHolidayName] = useState('Revolução Constitucionalista (SP)');

  // ============================================================================
  // Helpers de Risco CNPJ ROSA, KPIs, SLA de Rotas e Relatórios
  // ============================================================================

  const getLocalTodayIso = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const diffCalendarDaysFromToday = (isoDate: string | null): number | null => {
    if (!isoDate) return null;
    const todayIso = getLocalTodayIso();
    const [ty, tm, td] = todayIso.split('-').map(Number);
    const [ey, em, ed] = isoDate.split('-').map(Number);
    if (!ty || !tm || !td || !ey || !em || !ed) return null;

    const todayUtc = Date.UTC(ty, tm - 1, td);
    const targetUtc = Date.UTC(ey, em - 1, ed);
    return Math.round((targetUtc - todayUtc) / 86_400_000);
  };

  const findRosaAlert = (cnpj: string, customerName?: string): ClientBuyerItem | undefined => {
    const cleanTarget = normalizeCnpj(cnpj);
    return clients.find((c) => {
      if (!c.isRosa) return false;
      const sameCnpj = cleanTarget.length >= 11 && normalizeCnpj(c.cnpj) === cleanTarget;
      const sameName =
        customerName &&
        customerName.trim().length > 4 &&
        c.name.toUpperCase().includes(customerName.trim().toUpperCase());
      return sameCnpj || Boolean(sameName);
    });
  };

  const routeInsights = useMemo(() => {
    const attentionQuotes: Array<{ quote: QuoteRecord; reasons: string[] }> = [];
    const overdueInRoute: Array<{ quote: QuoteRecord; daysLate: number; expectedDate: string }> = [];
    const dueToday: Array<{ quote: QuoteRecord; expectedDate: string }> = [];
    const inRouteCountdown: Array<{
      quote: QuoteRecord;
      daysRemaining: number;
      expectedDate: string;
    }> = [];

    quotes.forEach((q) => {
      const isFinished = q.monitoringStatus === 'FINALIZADO';
      const expectedDate = calculateExpectedDeliveryDate(q.expeditionDate, q.deliveryDays, holidays);
      const dayDelta = diffCalendarDaysFromToday(expectedDate);
      const billingAudit = getBillingAudit(q);
      const rosa = findRosaAlert(q.recipientCnpj, q.customerName) || findRosaAlert(q.senderCnpj);

      const reasons: string[] = [];
      if (!isFinished && q.monitoringStatus === 'sem saida') {
        reasons.push('Sem expedição / saída');
      }
      if (!isFinished && q.monitoringStatus === 'COBRAR') {
        reasons.push('Cobrança / pendência operacional');
      }
      if (billingAudit === 'NG') {
        reasons.push('Divergência valor cobrado vs. cotado (NG)');
      }
      if (!isFinished && q.occurrenceCode !== null) {
        const occ = OCCURRENCES.find((o) => o.code === q.occurrenceCode);
        reasons.push(`Ocorrência #${q.occurrenceCode}${occ ? ` (${occ.nature})` : ''}`);
      }
      if (!isFinished && rosa) {
        reasons.push(`Destino crítico (${rosa.rosaProblem})`);
      }
      if (!isFinished && dayDelta !== null && dayDelta < 0) {
        reasons.push(`Atrasado há ${Math.abs(dayDelta)} dia(s)`);
      }

      if (reasons.length > 0) {
        attentionQuotes.push({ quote: q, reasons });
      }

      if (!isFinished && expectedDate && dayDelta !== null) {
        if (dayDelta < 0) {
          overdueInRoute.push({
            quote: q,
            daysLate: Math.abs(dayDelta),
            expectedDate,
          });
        } else if (dayDelta === 0) {
          dueToday.push({
            quote: q,
            expectedDate,
          });
        } else if (q.monitoringStatus === 'Em ROTA' || q.monitoringStatus === 'COBRAR') {
          inRouteCountdown.push({
            quote: q,
            daysRemaining: dayDelta,
            expectedDate,
          });
        }
      } else if (!isFinished && q.monitoringStatus === 'Em ROTA' && !expectedDate) {
        attentionQuotes.push({
          quote: q,
          reasons: ['Em rota sem data de expedição definida'],
        });
      }
    });

    overdueInRoute.sort((a, b) => b.daysLate - a.daysLate);
    inRouteCountdown.sort((a, b) => a.daysRemaining - b.daysRemaining);

    return {
      attentionQuotes,
      overdueInRoute,
      dueToday,
      inRouteCountdown,
    };
  }, [quotes, holidays, clients]);

  const kpis = useMemo(() => {
    const totalQuotes = quotes.length;
    const inRoute = quotes.filter((q) => q.monitoringStatus === 'Em ROTA').length;
    const toCharge = quotes.filter((q) => q.monitoringStatus === 'COBRAR').length;
    const finished = quotes.filter((q) => q.monitoringStatus === 'FINALIZADO').length;
    const noExit = quotes.filter((q) => q.monitoringStatus === 'sem saida').length;

    const validFreightPairs = quotes
      .map((q) => ({ freight: getEffectiveQuotedPrice(q), nf: q.invoiceValue }))
      .filter((item): item is { freight: number; nf: number } => item.freight !== null && item.nf > 0);

    const avgTaxaPct =
      validFreightPairs.length > 0
        ? validFreightPairs.reduce((acc, cur) => acc + (cur.freight / cur.nf) * 100, 0) /
          validFreightPairs.length
        : 0;

    const totalQuotedSum = quotes.reduce((acc, q) => acc + (getEffectiveQuotedPrice(q) || 0), 0);

    return {
      totalQuotes,
      inRoute,
      toCharge,
      finished,
      noExit,
      attentionCount: routeInsights.attentionQuotes.length,
      overdueCount: routeInsights.overdueInRoute.length,
      dueTodayCount: routeInsights.dueToday.length,
      countdownCount: routeInsights.inRouteCountdown.length,
      avgTaxaPct,
      totalQuotedSum,
    };
  }, [quotes, routeInsights]);

  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => {
      if (statusFilter !== 'ALL' && q.monitoringStatus !== statusFilter) {
        return false;
      }
      if (onlyRosaFilter) {
        const hasRosa =
          Boolean(findRosaAlert(q.recipientCnpj, q.customerName)) ||
          Boolean(findRosaAlert(q.senderCnpj));
        if (!hasRosa) return false;
      }
      if (searchTerm.trim()) {
        const term = searchTerm.trim().toLowerCase();
        const haystack = [
          q.code,
          q.requester,
          q.customerName,
          q.destinationCity,
          q.destinationUf,
          q.recipientCnpj,
          q.senderCnpj,
          q.cargoContent,
          q.exitInvoiceNumber,
          q.cteNumber,
          q.winnerCarrierName,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [quotes, statusFilter, onlyRosaFilter, searchTerm, clients]);

  const selectedQuote = useMemo(() => {
    return (
      filteredQuotes.find((q) => q.id === selectedQuoteId) ||
      quotes.find((q) => q.id === selectedQuoteId) ||
      filteredQuotes[0] ||
      quotes[0] ||
      null
    );
  }, [filteredQuotes, quotes, selectedQuoteId]);

  const reportByRequester = useMemo(() => {
    return requesters.map((req) => {
      const reqQuotes = quotes.filter((q) => q.requester === req.name);
      const finishedCount = reqQuotes.filter((q) => q.monitoringStatus === 'FINALIZADO').length;
      const totalInvoice = reqQuotes.reduce((acc, q) => acc + (q.invoiceValue || 0), 0);
      const totalFreight = reqQuotes.reduce((acc, q) => acc + (getEffectiveQuotedPrice(q) || 0), 0);
      return {
        requester: req.name,
        sector: req.sector,
        quotesCount: reqQuotes.length,
        finishedCount,
        totalInvoice,
        totalFreight,
      };
    });
  }, [requesters, quotes]);

  const reportByCarrier = useMemo(() => {
    return carriers.map((c) => {
      let quotedTimes = 0;
      let wonTimes = 0;
      let totalWonFreight = 0;
      const variances: number[] = [];

      quotes.forEach((q) => {
        const priced = q.proposals
          .map((p) => p.price)
          .filter((val): val is number => val !== null);
        const minPrice = priced.length > 0 ? Math.min(...priced) : null;
        const prop = q.proposals.find(
          (p) => p.carrierCode === c.code || p.carrierName === c.name
        );
        if (prop && prop.price !== null) {
          quotedTimes += 1;
          if (minPrice !== null && minPrice > 0) {
            variances.push(((prop.price - minPrice) / minPrice) * 100);
          }
        }
        if (q.winnerCarrierName === c.name) {
          wonTimes += 1;
          totalWonFreight += getEffectiveQuotedPrice(q) || 0;
        }
      });

      const avgVariance =
        variances.length > 0
          ? variances.reduce((acc, cur) => acc + cur, 0) / variances.length
          : null;

      return {
        code: c.code,
        name: c.name,
        quotedTimes,
        wonTimes,
        winRatePct: quotedTimes > 0 ? (wonTimes / quotedTimes) * 100 : 0,
        avgVariancePct: avgVariance,
        totalWonFreight,
      };
    });
  }, [carriers, quotes]);

  const varianceBands = useMemo(() => {
    const bands = [
      { label: '🟢 Competitivo (≤ +10% do menor)', count: 0, tone: 'bg-emerald-100 text-emerald-800' },
      { label: '🟡 Moderado (+10% a +25%)', count: 0, tone: 'bg-amber-100 text-amber-800' },
      { label: '🟠 Elevado (+25% a +50%)', count: 0, tone: 'bg-orange-100 text-orange-800' },
      { label: '🔴 Crítico (> +50% acima)', count: 0, tone: 'bg-rose-100 text-rose-800' },
    ];

    quotes.forEach((q) => {
      const priced = q.proposals
        .map((p) => p.price)
        .filter((val): val is number => val !== null);
      if (priced.length < 2) return;
      const minVal = Math.min(...priced);
      if (minVal <= 0) return;

      q.proposals.forEach((p) => {
        if (p.price === null || p.price === minVal) return;
        const pct = ((p.price - minVal) / minVal) * 100;
        if (pct <= 10) bands[0].count += 1;
        else if (pct <= 25) bands[1].count += 1;
        else if (pct <= 50) bands[2].count += 1;
        else bands[3].count += 1;
      });
    });

    const totalComparisons = bands.reduce((acc, b) => acc + b.count, 0);
    return bands.map((b) => ({
      ...b,
      sharePct: totalComparisons > 0 ? (b.count / totalComparisons) * 100 : 0,
    }));
  }, [quotes]);

  const exportReportCsv = () => {
    const lines = [
      ['Cotacao', 'Data', 'Solicitante', 'Cliente', 'UF', 'Cidade', 'Preferencia', 'Vencedora', 'Valor_Frete', 'Status'].join(';'),
      ...quotes.map((q) =>
        [
          q.code,
          q.requestDate,
          q.requester,
          `"${q.customerName.replace(/"/g, '""')}"`,
          q.destinationUf,
          `"${q.destinationCity.replace(/"/g, '""')}"`,
          q.preference,
          `"${q.winnerCarrierName.replace(/"/g, '""')}"`,
          (getEffectiveQuotedPrice(q) ?? 0).toFixed(2).replace('.', ','),
          q.monitoringStatus,
        ].join(';')
      ),
    ];

    const blob = new Blob([`\uFEFF${lines.join('\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'relatorio-cotacoes-sla-2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ============================================================================
  // Ações de Cotação (Criar / Editar)
  // ============================================================================

  const openNewQuoteModal = () => {
    const nextNum = String(quotes.length + 1).padStart(4, '0');
    setEditingQuoteId(null);
    setFormCode(`26/${nextNum}`);
    setFormRequestDate('2026-01-14');
    setFormRequester(requesters[0]?.name || 'ALINE');
    setFormPaymentMode('REMETENTE (CIF)');
    setFormSenderCnpj('65.482.309/0001-00');
    setFormRecipientCnpj('52.956.901/0001-55');
    setFormOriginCity('SÃO PAULO');
    setFormOriginUf('SP');
    setFormDestCity('ATIBAIA');
    setFormDestUf('SP');
    setFormCustomerName('HOSPITAL NOVO ATIBAIA');
    setFormPreference('PREÇO');
    setFormInvoiceValue(15400);
    setFormCargoContent('02 - TRANSDUTORES DOPPLER + CABOS');
    setFormBoxType(boxes[0]?.name || 'Caixa de Papelão');
    setFormCarrierNote('CONFIRMAR HORÁRIO DE RECEBIMENTO NO SETOR CLÍNICO');
    setFormDeliveryDays(2);
    setFormModal('RODOVIÁRIO');
    setFormExpeditionDate('2026-01-15');
    setFormVolumes([{ id: `fv-${Date.now()}`, lengthCm: 36, widthCm: 25, heightCm: 18, weightKg: 3.2 }]);
    setFormProposals([
      { carrierCode: '1', carrierName: '1 - PROGRESSIVA', price: 245.0, days: 2 },
      { carrierCode: '5', carrierName: '5 - TCE', price: 262.5, days: 2 },
      { carrierCode: '7', carrierName: '7 - LOGGICA CARGAS', price: 238.9, days: 2 },
      { carrierCode: '8', carrierName: '8 - AEXLOG', price: 289.0, days: 1 },
    ]);
    setFormRenegotiation('');
    setFormWinner('7 - LOGGICA CARGAS');
    setIsQuoteModalOpen(true);
  };

  const openEditQuoteModal = (q: QuoteRecord) => {
    setEditingQuoteId(q.id);
    setFormCode(q.code);
    setFormRequestDate(q.requestDate);
    setFormRequester(q.requester);
    setFormPaymentMode(q.paymentMode);
    setFormSenderCnpj(q.senderCnpj);
    setFormRecipientCnpj(q.recipientCnpj);
    setFormOriginCity(q.originCity);
    setFormOriginUf(q.originUf);
    setFormDestCity(q.destinationCity);
    setFormDestUf(q.destinationUf);
    setFormCustomerName(q.customerName);
    setFormPreference(q.preference);
    setFormInvoiceValue(q.invoiceValue);
    setFormCargoContent(q.cargoContent);
    setFormBoxType(q.boxType);
    setFormCarrierNote(q.carrierNote);
    setFormDeliveryDays(q.deliveryDays);
    setFormModal(q.modal);
    setFormExpeditionDate(q.expeditionDate || '');
    setFormVolumes(q.volumes.map((v) => ({ ...v })));
    setFormProposals(q.proposals.map((p) => ({ ...p })));
    setFormRenegotiation(q.renegotiationPrice !== null ? String(q.renegotiationPrice) : '');
    setFormWinner(q.winnerCarrierName);
    setIsQuoteModalOpen(true);
  };

  const handleSaveQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const solObj = requesters.find((s) => s.name === formRequester);
    const parsedReneg = formRenegotiation.trim() === '' ? null : Number(formRenegotiation);
    const expDate = formExpeditionDate.trim() === '' ? null : formExpeditionDate;

    if (editingQuoteId) {
      setQuotes((prev) =>
        prev.map((q) => {
          if (q.id !== editingQuoteId) return q;
          return {
            ...q,
            code: formCode,
            requestDate: formRequestDate,
            requester: formRequester,
            requesterEmail: solObj?.email || q.requesterEmail,
            paymentMode: formPaymentMode,
            senderCnpj: formSenderCnpj,
            recipientCnpj: formRecipientCnpj,
            originCity: formOriginCity,
            originUf: formOriginUf,
            destinationCity: formDestCity,
            destinationUf: formDestUf,
            customerName: formCustomerName,
            preference: formPreference,
            invoiceValue: Number(formInvoiceValue) || 0,
            cargoContent: formCargoContent,
            boxType: formBoxType,
            carrierNote: formCarrierNote,
            volumes: formVolumes,
            proposals: formProposals,
            renegotiationPrice: parsedReneg,
            winnerCarrierName: formWinner,
            modal: formModal,
            deliveryDays: Number(formDeliveryDays) || 1,
            expeditionDate: expDate,
            monitoringStatus:
              q.monitoringStatus === 'FINALIZADO'
                ? 'FINALIZADO'
                : expDate
                ? 'Em ROTA'
                : 'sem saida',
          };
        })
      );
      setSelectedQuoteId(editingQuoteId);
    } else {
      const newId = `q-${Date.now()}`;
      const created: QuoteRecord = {
        id: newId,
        code: formCode,
        requestDate: formRequestDate,
        requester: formRequester,
        requesterEmail: solObj?.email || 'comercial@panamedical.com.br',
        paymentMode: formPaymentMode,
        senderCnpj: formSenderCnpj,
        recipientCnpj: formRecipientCnpj,
        originCity: formOriginCity,
        originUf: formOriginUf,
        destinationCity: formDestCity,
        destinationUf: formDestUf,
        customerName: formCustomerName,
        preference: formPreference,
        invoiceValue: Number(formInvoiceValue) || 0,
        cargoContent: formCargoContent,
        boxType: formBoxType,
        carrierNote: formCarrierNote,
        volumes: formVolumes,
        proposals: formProposals,
        renegotiationPrice: parsedReneg,
        winnerCarrierName: formWinner,
        modal: formModal,
        deliveryDays: Number(formDeliveryDays) || 1,
        expeditionDate: expDate,
        exitInvoiceNumber: '',
        cteNumber: '',
        billedPrice: null,
        monitoringStatus: expDate ? 'Em ROTA' : 'sem saida',
        deliveredFlag: 'NÃO',
        occurrenceCode: null,
        occurrenceDetail: '',
      };
      setQuotes((prev) => [created, ...prev]);
      setSelectedQuoteId(newId);
      setEmailQuoteId(newId);
    }

    setIsQuoteModalOpen(false);
  };

  // ============================================================================
  // Gerador de E-mail (DADOS PARA E-MAL)
  // ============================================================================

  const emailQuote = useMemo(
    () => quotes.find((q) => q.id === emailQuoteId) || quotes[0],
    [quotes, emailQuoteId]
  );

  const selectedCarriersObj = useMemo(
    () => carriers.filter((c) => c.active && selectedCarrierCodes.includes(c.code)),
    [carriers, selectedCarrierCodes]
  );

  const emailToRecipients = useMemo(() => {
    const carrierEmails = selectedCarriersObj.map((c) => c.defaultEmails).join(';');
    if (includeRequesterCopy && emailQuote?.requesterEmail) {
      return `${carrierEmails};${emailQuote.requesterEmail}`;
    }
    return carrierEmails;
  }, [selectedCarriersObj, includeRequesterCopy, emailQuote]);

  const emailSubject = useMemo(() => {
    if (!emailQuote) return '';
    const modeShort = emailQuote.paymentMode.includes('FOB') ? 'FOB' : 'CIF';
    return `COTAÇÃO - ${modeShort} - ${emailQuote.code} - ${emailQuote.originCity} - ${emailQuote.originUf} → ${emailQuote.destinationCity} - ${emailQuote.destinationUf}`;
  }, [emailQuote]);

  const emailBody = useMemo(() => {
    if (!emailQuote) return '';
    const payerCnpj = emailQuote.paymentMode.includes('FOB')
      ? emailQuote.recipientCnpj
      : emailQuote.senderCnpj;

    const volumesLines = emailQuote.volumes
      .map((v, idx) => {
        const m3 = getVolumeCubageM3(v).toFixed(4);
        return `• Volume ${idx + 1}: ${v.lengthCm}C x ${v.widthCm}L x ${v.heightCm}A cm | Peso: ${v.weightKg} kg (${m3} m³)`;
      })
      .join('\n');

    const totalVol = emailQuote.volumes.length;
    const totalWeight = getTotalWeightKg(emailQuote.volumes).toFixed(2);
    const totalCubage = getTotalCubageM3(emailQuote.volumes).toFixed(4);
    const rosaAlert = findRosaAlert(emailQuote.recipientCnpj, emailQuote.customerName);

    return [
      `Prezados,`,
      ``,
      `Solicitamos cotação de frete (${emailQuote.paymentMode}) conforme dados abaixo:`,
      `• Código de Controle: ${emailQuote.code}`,
      `• Trecho: ${emailQuote.originCity} - ${emailQuote.originUf} → ${emailQuote.destinationCity} - ${emailQuote.destinationUf}`,
      `• Destinatário / Cliente: ${emailQuote.customerName}`,
      `• CNPJ Tomador: ${payerCnpj}`,
      `• CNPJ Remetente: ${emailQuote.senderCnpj}`,
      `• CNPJ Destinatário: ${emailQuote.recipientCnpj}`,
      `• Preferência: ${emailQuote.preference}`,
      `• Valor aproximado da NF: ${formatCurrencyBrl(emailQuote.invoiceValue)}`,
      `• Tipo de mercadoria: ${emailQuote.cargoContent}`,
      `• Tipo de embalagem: ${emailQuote.boxType}`,
      `• Total de Volumes / Peso / Cubagem: ${totalVol} vol(s) | ${totalWeight} kg | ${totalCubage} m³`,
      ``,
      `Dimensões e Pesos por Volume:`,
      volumesLines,
      ``,
      `Observação ao Transportador: ${emailQuote.carrierNote || 'N/A'}`,
      rosaAlert
        ? `⚠️ ATENÇÃO (CNPJ ROSA): ${rosaAlert.rosaProblem} — ${rosaAlert.rosaSolution}`
        : ``,
      ``,
      `Solicitante: ${emailQuote.requester} (${emailQuote.requesterEmail})`,
    ]
      .filter((line) => line !== undefined)
      .join('\n');
  }, [emailQuote, clients]);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback silencioso caso o navegador bloqueie clipboard em iframe
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const updateQuoteField = <K extends keyof QuoteRecord>(
    quoteId: string,
    field: K,
    value: QuoteRecord[K]
  ) => {
    setQuotes((prev) => prev.map((q) => (q.id === quoteId ? { ...q, [field]: value } : q)));
  };

  const selectedRosaInForm = findRosaAlert(formRecipientCnpj, formCustomerName);
  const portalDrawerQuote = quotes.find((q) => q.id === activePortalDrawerQuoteId) || null;

  const navGroups: Array<{
    title: string;
    items: Array<{ id: NavSectionId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }>;
  }> = [
    {
      title: 'Operação',
      items: [
        { id: 'overview', label: 'Visão Geral / KPIs', icon: LayoutDashboard },
        { id: 'quote-email', label: 'Nova Cotação & Disparo', icon: FileSpreadsheet },
        {
          id: 'monitoring',
          label: 'Monitoramento de Entregas',
          icon: ClipboardCheck,
          badge: kpis.inRoute + kpis.toCharge,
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
          badge: clients.filter((c) => c.isRosa).length,
        },
        { id: 'boxes-holidays', label: 'Caixas & Feriados', icon: Package },
      ],
    },
    {
      title: 'Inteligência',
      items: [{ id: 'reports', label: 'Relatórios & Análises', icon: BarChart3 }],
    },
  ];

  const activeNavLabel =
    navGroups.flatMap((g) => g.items).find((item) => item.id === activeNav)?.label ||
    'Visão Geral / KPIs';

  const selectNav = (id: NavSectionId) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-800">
      {/* Overlay Mobile para Menu Lateral */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      {/* ====================================================================
          MENU LATERAL FIXO / COLAPSÁVEL ("Torre de Controle Logístico")
      ==================================================================== */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-800 bg-slate-950 text-slate-200 transition-all duration-200 lg:sticky lg:top-0 lg:h-screen ${
          sidebarCollapsed ? 'lg:w-20' : 'lg:w-72'
        } w-72 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Cabeçalho do Menu Lateral */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/90 px-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400 ring-1 ring-sky-400/30">
              <Truck className="h-5 w-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">Torre Logística</div>
                <div className="truncate text-[11px] text-slate-400">Controle de Cotação 2026</div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            className="hidden rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white lg:inline-flex"
            title={sidebarCollapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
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
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Seções Agrupadas de Navegação */}
        <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => (
            <div key={group.title}>
              {!sidebarCollapsed && (
                <div className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {group.title}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectNav(item.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                        active
                          ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30'
                          : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-sky-400' : 'text-slate-500 group-hover:text-slate-300'
                          }`}
                        />
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </span>

                      {!sidebarCollapsed && typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="ml-2 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-sky-300">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Rodapé da Sidebar */}
        {!sidebarCollapsed && (
          <div className="border-t border-slate-800/90 p-4 text-xs text-slate-400">
            <div className="font-semibold text-slate-200">Base Operacional Ativa</div>
            <div className="mt-0.5 text-[11px]">
              {quotes.length} cotações • {clients.filter((c) => c.isRosa).length} alertas CNPJ ROSA
            </div>
          </div>
        )}
      </aside>

      {/* ====================================================================
          ÁREA PRINCIPAL DIREITA
      ==================================================================== */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar Compacta */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Abrir menu"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                Torre de Controle Logístico
              </div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">{activeNavLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportReportCsv}
              className="hidden items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar CSV
            </button>
            <button
              type="button"
              onClick={openNewQuoteModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-500 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Nova Cotação
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
          {/* ==================================================================
              1. VISÃO GERAL / KPIs
          ================================================================== */}
          {activeNav === 'overview' && (
            <div className="space-y-6">
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <button
                  type="button"
                  onClick={() =>
                    setOperationalFocus((prev) => (prev === 'ATTENTION' ? 'ALL' : 'ATTENTION'))
                  }
                  className={`rounded-xl border p-4 text-left shadow-xs transition ${
                    operationalFocus === 'ATTENTION'
                      ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-300'
                      : 'border-amber-200 bg-amber-50/60 hover:bg-amber-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold uppercase text-amber-800">
                    <span>Demandam Atenção</span>
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  </div>
                  <div className="mt-2 text-2xl font-bold text-amber-900">
                    {kpis.attentionCount}
                  </div>
                  <div className="mt-1 text-xs text-amber-800">
                    Ocorrências, sem saída, cobrar ou divergência NG
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOperationalFocus((prev) => (prev === 'OVERDUE' ? 'ALL' : 'OVERDUE'))
                  }
                  className={`rounded-xl border p-4 text-left shadow-xs transition ${
                    operationalFocus === 'OVERDUE'
                      ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-300'
                      : 'border-rose-200 bg-rose-50/60 hover:bg-rose-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold uppercase text-rose-800">
                    <span>Em Rota Acima do Prazo</span>
                    <Clock className="h-4 w-4 text-rose-600" />
                  </div>
                  <div className="mt-2 text-2xl font-bold text-rose-700">{kpis.overdueCount}</div>
                  <div className="mt-1 text-xs text-rose-700">
                    Entregas vencidas aguardando conclusão
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOperationalFocus((prev) => (prev === 'DUE_TODAY' ? 'ALL' : 'DUE_TODAY'))
                  }
                  className={`rounded-xl border p-4 text-left shadow-xs transition ${
                    operationalFocus === 'DUE_TODAY'
                      ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-300'
                      : 'border-sky-200 bg-sky-50/60 hover:bg-sky-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold uppercase text-sky-800">
                    <span>Entrega Prevista Hoje</span>
                    <Calendar className="h-4 w-4 text-sky-600" />
                  </div>
                  <div className="mt-2 text-2xl font-bold text-sky-800">{kpis.dueTodayCount}</div>
                  <div className="mt-1 text-xs text-sky-700">
                    Programados para finalizar hoje ({formatDateBr(getLocalTodayIso())})
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOperationalFocus((prev) =>
                      prev === 'IN_ROUTE_COUNTDOWN' ? 'ALL' : 'IN_ROUTE_COUNTDOWN'
                    )
                  }
                  className={`rounded-xl border p-4 text-left shadow-xs transition ${
                    operationalFocus === 'IN_ROUTE_COUNTDOWN'
                      ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-300'
                      : 'border-emerald-200 bg-emerald-50/60 hover:bg-emerald-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold uppercase text-emerald-800">
                    <span>Em Rota (Dias Restantes)</span>
                    <Truck className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="mt-2 text-2xl font-bold text-emerald-800">
                    {kpis.countdownCount}
                  </div>
                  <div className="mt-1 text-xs text-emerald-700">
                    Contagem regressiva até a previsão de entrega
                  </div>
                </button>
              </section>

              {/* Painel Operacional de Atenção e Rotas em Andamento */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Fretes que Demandam Atenção & Rotas em Andamento
                      </h2>
                      <p className="text-xs text-slate-500">
                        Acompanhamento de atrasos, entregas do dia e dias restantes para finalizar.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {operationalFocus !== 'ALL' && (
                        <button
                          type="button"
                          onClick={() => setOperationalFocus('ALL')}
                          className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                        >
                          Limpar filtro
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => selectNav('monitoring')}
                        className="text-xs font-semibold text-sky-600 hover:underline"
                      >
                        Abrir monitoramento
                      </button>
                    </div>
                  </div>

                  {/* 1. Em Rota Acima do Prazo */}
                  {(operationalFocus === 'ALL' || operationalFocus === 'OVERDUE') && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
                        Em Rota Acima do Prazo ({routeInsights.overdueInRoute.length})
                      </div>
                      {routeInsights.overdueInRoute.length === 0 ? (
                        <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                          Nenhuma rota acima do prazo no momento.
                        </div>
                      ) : (
                        routeInsights.overdueInRoute.map(({ quote, daysLate, expectedDate }) => (
                          <div
                            key={`overdue-${quote.id}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-900">
                                {quote.code} • {quote.customerName}
                              </div>
                              <div className="mt-0.5 text-slate-600">
                                {quote.winnerCarrierName} • Previsão: {formatDateBr(expectedDate)}
                              </div>
                            </div>
                            <span className="rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-extrabold text-white">
                              +{daysLate} {daysLate === 1 ? 'dia' : 'dias'} acima do prazo
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* 2. Entrega Prevista Para Hoje */}
                  {(operationalFocus === 'ALL' || operationalFocus === 'DUE_TODAY') && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700">
                        Entrega Prevista Para o Dia ({routeInsights.dueToday.length})
                      </div>
                      {routeInsights.dueToday.length === 0 ? (
                        <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                          Nenhuma entrega prevista para hoje.
                        </div>
                      ) : (
                        routeInsights.dueToday.map(({ quote, expectedDate }) => (
                          <div
                            key={`today-${quote.id}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-900">
                                {quote.code} • {quote.customerName}
                              </div>
                              <div className="mt-0.5 text-slate-600">
                                {quote.winnerCarrierName} • {quote.destinationCity}/{quote.destinationUf}
                              </div>
                            </div>
                            <span className="rounded-full bg-sky-600 px-2.5 py-1 text-[11px] font-extrabold text-white">
                              Entrega Hoje ({formatDateBr(expectedDate)})
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* 3. Em Rota — Dias Restantes Para Finalizar */}
                  {(operationalFocus === 'ALL' || operationalFocus === 'IN_ROUTE_COUNTDOWN') && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                        Em Rota — Dias Restantes Para Finalizar ({routeInsights.inRouteCountdown.length})
                      </div>
                      {routeInsights.inRouteCountdown.length === 0 ? (
                        <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                          Nenhum frete em rota com contagem regressiva ativa.
                        </div>
                      ) : (
                        routeInsights.inRouteCountdown.map(
                          ({ quote, daysRemaining, expectedDate }) => (
                            <div
                              key={`countdown-${quote.id}`}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs"
                            >
                              <div>
                                <div className="font-bold text-slate-900">
                                  {quote.code} • {quote.customerName}
                                </div>
                                <div className="mt-0.5 text-slate-600">
                                  {quote.winnerCarrierName} • Previsão: {formatDateBr(expectedDate)}
                                </div>
                              </div>
                              <span className="rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-extrabold text-white">
                                Faltam {daysRemaining} {daysRemaining === 1 ? 'dia' : 'dias'} para finalizar
                              </span>
                            </div>
                          )
                        )
                      )}
                    </div>
                  )}

                  {/* 4. Fretes que Demandam Atenção */}
                  {(operationalFocus === 'ALL' || operationalFocus === 'ATTENTION') && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                        Fretes que Demandam Atenção ({routeInsights.attentionQuotes.length})
                      </div>
                      {routeInsights.attentionQuotes.length === 0 ? (
                        <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                          Nenhum frete com alerta ou pendência no momento.
                        </div>
                      ) : (
                        routeInsights.attentionQuotes.map(({ quote, reasons }) => (
                          <div
                            key={`attn-${quote.id}`}
                            className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-bold text-slate-900">
                                {quote.code} • {quote.customerName}
                              </span>
                              <span className="rounded bg-amber-200 px-2 py-0.5 text-[10px] font-extrabold text-amber-950">
                                {quote.monitoringStatus}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {reasons.map((r) => (
                                <span
                                  key={r}
                                  className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-200"
                                >
                                  {r}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Coluna Direita: Resumo Geral de Cotações & KPIs */}
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Resumo Operacional & Cotações
                      </h2>
                      <p className="text-xs text-slate-500">
                        Totais da base e acompanhamento rápido por frete.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => selectNav('quote-email')}
                      className="text-xs font-semibold text-sky-600 hover:underline"
                    >
                      Ver cotações
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="font-semibold text-slate-500">Cotações Registradas</div>
                      <div className="mt-1 text-xl font-bold text-slate-900">{kpis.totalQuotes}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        Total fretes: {formatCurrencyBrl(kpis.totalQuotedSum)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="font-semibold text-slate-500">Taxa Média Frete / NF</div>
                      <div className="mt-1 text-xl font-bold text-slate-900">
                        {kpis.avgTaxaPct.toFixed(2)}%
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {kpis.finished} finalizada(s) • {kpis.noExit} sem saída
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 text-xs">
                    {quotes.map((q) => {
                      const audit = getBillingAudit(q);
                      const expectedDate = calculateExpectedDeliveryDate(
                        q.expeditionDate,
                        q.deliveryDays,
                        holidays
                      );
                      const dayDelta = diffCalendarDaysFromToday(expectedDate);

                      let prazoTag = expectedDate ? `Prev: ${formatDateBr(expectedDate)}` : 'sem saida';
                      if (q.monitoringStatus !== 'FINALIZADO' && dayDelta !== null) {
                        if (dayDelta < 0) prazoTag = `${Math.abs(dayDelta)}d atrasado`;
                        else if (dayDelta === 0) prazoTag = 'Entrega hoje';
                        else if (q.monitoringStatus === 'Em ROTA') {
                          prazoTag = `Faltam ${dayDelta}d`;
                        }
                      }

                      return (
                        <div
                          key={q.id}
                          className="flex flex-wrap items-center justify-between gap-2 py-3"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">{q.code}</span>
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                {q.monitoringStatus}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  audit === 'OK'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : audit === 'NG'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {audit}
                              </span>
                            </div>
                            <div className="mt-0.5 text-slate-600">
                              {q.customerName} • <strong>{q.requester}</strong>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="font-bold text-slate-900">
                              {formatCurrencyBrl(getEffectiveQuotedPrice(q))}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-500">
                              {prazoTag}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================================
              2. NOVA COTAÇÃO & DISPARO (COTAÇÕES, VOLUMES E GERADOR DE E-MAIL)
          ================================================================== */}
          {activeNav === 'quote-email' && (
            <div className="space-y-6">
              {/* Filtros */}
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar por código (26/0001), cliente, solicitante, cidade, CNPJ ou NF..."
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                    <Filter className="h-3.5 w-3.5" /> Status:
                  </span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-sky-500"
                  >
                    <option value="ALL">Todos</option>
                    <option value="VALIDA">VALIDA</option>
                    <option value="Em ROTA">Em ROTA</option>
                    <option value="COBRAR">COBRAR</option>
                    <option value="FINALIZADO">FINALIZADO</option>
                    <option value="sem saida">sem saida</option>
                    <option value="INVALIDO">INVALIDO</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setOnlyRosaFilter((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      onlyRosaFilter
                        ? 'border-rose-500 bg-rose-600 text-white'
                        : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                    }`}
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Apenas CNPJ ROSA
                  </button>
                </div>
              </div>

              {/* Tabela de Cotações */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Cotação / Data</th>
                        <th className="px-4 py-3">Solicitante / Pag</th>
                        <th className="px-4 py-3">Cliente / Destino</th>
                        <th className="px-4 py-3">Vol / Peso / m³</th>
                        <th className="px-4 py-3">Preferência</th>
                        <th className="px-4 py-3">Vencedora / Valor</th>
                        <th className="px-4 py-3">Previsão SLA</th>
                        <th className="px-4 py-3 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredQuotes.map((q) => {
                        const rosaAlert =
                          findRosaAlert(q.recipientCnpj, q.customerName) ||
                          findRosaAlert(q.senderCnpj);
                        const isSelected = selectedQuote?.id === q.id;
                        const effectivePrice = getEffectiveQuotedPrice(q);
                        const expectedDate = calculateExpectedDeliveryDate(
                          q.expeditionDate,
                          q.deliveryDays,
                          holidays
                        );

                        return (
                          <tr
                            key={q.id}
                            onClick={() => {
                              setSelectedQuoteId(q.id);
                              setEmailQuoteId(q.id);
                            }}
                            className={`cursor-pointer transition ${
                              rosaAlert
                                ? 'bg-rose-50/70 hover:bg-rose-100/70'
                                : isSelected
                                ? 'bg-sky-50/70'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="px-4 py-3 align-top">
                              <div className="font-bold text-slate-900">{q.code}</div>
                              <div className="text-xs text-slate-500">
                                {formatDateBr(q.requestDate)}
                              </div>
                            </td>

                            <td className="px-4 py-3 align-top">
                              <div className="font-semibold text-slate-800">{q.requester}</div>
                              <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                                {q.paymentMode.includes('FOB') ? 'FOB' : 'CIF'}
                              </span>
                            </td>

                            <td className="max-w-xs px-4 py-3 align-top">
                              <div className="flex items-start gap-1.5">
                                {rosaAlert && (
                                  <span className="mt-0.5 inline-flex shrink-0 items-center rounded bg-pink-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                    ROSA
                                  </span>
                                )}
                                <div>
                                  <div className="line-clamp-1 font-semibold text-slate-900">
                                    {q.customerName}
                                  </div>
                                  <div className="text-xs text-slate-500">
                                    {q.destinationCity} - {q.destinationUf} • {q.recipientCnpj}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 align-top">
                              <div className="font-semibold text-slate-800">
                                {q.volumes.length} vol • {getTotalWeightKg(q.volumes).toFixed(2)} kg
                              </div>
                              <div className="text-xs text-slate-500">
                                {getTotalCubageM3(q.volumes).toFixed(4)} m³ • {q.boxType}
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 align-top">
                              <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
                                {q.preference}
                              </span>
                              <div className="mt-1 text-[11px] text-slate-500">{q.modal}</div>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 align-top">
                              <div className="font-semibold text-slate-800">
                                {q.winnerCarrierName || '—'}
                              </div>
                              <div className="text-xs font-bold text-emerald-700">
                                {formatCurrencyBrl(effectivePrice)}
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 align-top">
                              <div className="text-xs font-semibold text-slate-800">
                                {expectedDate ? formatDateBr(expectedDate) : 'sem saida'}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {q.deliveryDays} dia(s) útil(eis)
                              </div>
                            </td>

                            <td
                              className="whitespace-nowrap px-4 py-3 text-right align-top"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => openEditQuoteModal(q)}
                                className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 transition hover:bg-slate-100"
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
              </div>

              {/* Detalhe da Cotação + Comparativo + Gerador de E-mail */}
              {selectedQuote && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                          Volumes & Comparativo
                        </span>
                        <h3 className="text-base font-bold text-slate-900">
                          Cotação {selectedQuote.code} • {selectedQuote.preference}
                        </h3>
                      </div>
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                        {selectedQuote.volumes.length} vol • {getTotalWeightKg(selectedQuote.volumes).toFixed(2)} kg •{' '}
                        {getTotalCubageM3(selectedQuote.volumes).toFixed(4)} m³
                      </span>
                    </div>

                    {(() => {
                      const rosa = findRosaAlert(
                        selectedQuote.recipientCnpj,
                        selectedQuote.customerName
                      );
                      if (!rosa) return null;
                      return (
                        <div className="rounded-lg border border-pink-300 bg-pink-50 p-3 text-xs text-pink-950">
                          <div className="flex items-center gap-1.5 font-bold text-pink-700">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            ALERTA CNPJ ROSA — {rosa.rosaProblem}
                          </div>
                          <p className="mt-1 leading-relaxed">{rosa.rosaSolution}</p>
                        </div>
                      );
                    })()}

                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-200 text-xs">
                        <thead className="bg-slate-50 font-bold text-slate-600">
                          <tr>
                            <th className="px-3 py-2">Transportadora</th>
                            <th className="px-3 py-2 text-right">Valor</th>
                            <th className="px-3 py-2 text-center">Vencedora</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedQuote.proposals.map((prop) => {
                            const isWinner = selectedQuote.winnerCarrierName === prop.carrierName;
                            return (
                              <tr
                                key={prop.carrierCode}
                                className={isWinner ? 'bg-emerald-50/70' : 'hover:bg-slate-50'}
                              >
                                <td className="px-3 py-2 font-semibold text-slate-800">
                                  {prop.carrierName}
                                </td>
                                <td className="px-3 py-2 text-right font-bold text-slate-900">
                                  {formatCurrencyBrl(prop.price)}
                                </td>
                                <td className="px-3 py-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuoteField(
                                        selectedQuote.id,
                                        'winnerCarrierName',
                                        prop.carrierName
                                      )
                                    }
                                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                      isWinner
                                        ? 'bg-emerald-600 text-white'
                                        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                                    }`}
                                  >
                                    {isWinner ? 'Selecionada' : 'Escolher'}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-xs">
                      <span className="font-bold text-amber-900">RENEGOCIAÇÃO (R$):</span>
                      <input
                        type="number"
                        step="0.01"
                        value={selectedQuote.renegotiationPrice ?? ''}
                        onChange={(e) =>
                          updateQuoteField(
                            selectedQuote.id,
                            'renegotiationPrice',
                            e.target.value === '' ? null : Number(e.target.value)
                          )
                        }
                        placeholder="Sem renegociação"
                        className="w-36 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-bold text-slate-900"
                      />
                    </div>
                  </div>

                  {/* Gerador de E-mail (DADOS PARA E-MAL) */}
                  {emailQuote && (
                    <div className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2">
                          <Send className="h-4 w-4 text-sky-600" />
                          <h3 className="text-base font-bold text-slate-900">
                            Disparo / Prévia de E-mail ({emailQuote.code})
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(`${emailSubject}\n\n${emailBody}`, 'full')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          {copiedKey === 'full' ? 'Copiado!' : 'Copiar E-mail'}
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {carriers
                          .filter((carrier) => carrier.active)
                          .map((carrier) => {
                            const checked = selectedCarrierCodes.includes(carrier.code);
                            return (
                              <button
                                key={carrier.code}
                                type="button"
                                onClick={() =>
                                  setSelectedCarrierCodes((prev) =>
                                    prev.includes(carrier.code)
                                      ? prev.filter((item) => item !== carrier.code)
                                      : [...prev, carrier.code]
                                  )
                                }
                                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                                  checked
                                    ? 'border-sky-400 bg-sky-50 text-sky-900'
                                    : 'border-slate-200 bg-white text-slate-500'
                                }`}
                              >
                                {carrier.name}
                              </button>
                            );
                          })}
                      </div>

                      <label className="flex items-center gap-2 text-xs text-slate-700">
                        <input
                          type="checkbox"
                          checked={includeRequesterCopy}
                          onChange={(e) => setIncludeRequesterCopy(e.target.checked)}
                          className="rounded border-slate-300 text-sky-600"
                        />
                        <span>
                          Copiar solicitante <strong>{emailQuote.requester}</strong> ({emailQuote.requesterEmail})
                        </span>
                      </label>

                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs">
                        <div className="font-bold text-slate-500">PARA:</div>
                        <div className="mt-0.5 break-all font-mono text-[11px] text-slate-700">
                          {emailToRecipients || 'Selecione ao menos uma transportadora.'}
                        </div>
                        <div className="mt-2 font-bold text-slate-500">ASSUNTO:</div>
                        <div className="mt-0.5 font-bold text-slate-900">{emailSubject}</div>
                      </div>

                      <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 font-sans text-xs leading-relaxed text-slate-800">
                        {emailBody}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==================================================================
              3. MONITORAMENTO DE ENTREGAS (MONIT.ENTREGAS)
          ================================================================== */}
          {activeNav === 'monitoring' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Monitoramento de Entregas, SLA & Conferência de Cobrança
                  </h2>
                  <p className="text-xs text-slate-500">
                    Previsão em dias úteis descontando feriados cadastrados. Conferência compara Valor Cobrado vs. Cotado (OK / NG / OFF).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded bg-emerald-100 px-2 py-1 font-bold text-emerald-800">OK</span>
                  <span className="rounded bg-rose-100 px-2 py-1 font-bold text-rose-800">NG</span>
                  <span className="rounded bg-slate-100 px-2 py-1 font-bold text-slate-700">OFF</span>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      <tr>
                        <th className="px-3 py-3">Cotação / Cliente</th>
                        <th className="px-3 py-3">Vencedora / Modal</th>
                        <th className="px-3 py-3">Saída / Prazo</th>
                        <th className="px-3 py-3">NF Saída / CT-e</th>
                        <th className="px-3 py-3">Previsão Entrega</th>
                        <th className="px-3 py-3">Cotado vs Cobrado</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Ocorrência</th>
                        <th className="px-3 py-3 text-right">Portal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {quotes.map((q) => {
                        const expectedDate = calculateExpectedDeliveryDate(
                          q.expeditionDate,
                          q.deliveryDays,
                          holidays
                        );
                        const quotedVal = getEffectiveQuotedPrice(q);
                        const audit = getBillingAudit(q);

                        const statusBadgeStyle: Record<MonitoringStatus, string> = {
                          VALIDA: 'bg-sky-100 text-sky-800',
                          INVALIDO: 'bg-slate-200 text-slate-700',
                          'Em ROTA': 'bg-amber-100 text-amber-800',
                          COBRAR: 'bg-orange-100 text-orange-800',
                          FINALIZADO: 'bg-emerald-100 text-emerald-800',
                          'sem saida': 'bg-rose-100 text-rose-800',
                        };

                        const auditBadgeStyle: Record<BillingAudit, string> = {
                          OK: 'bg-emerald-600 text-white',
                          NG: 'bg-rose-600 text-white',
                          OFF: 'bg-slate-200 text-slate-700',
                        };

                        return (
                          <tr key={q.id} className="hover:bg-slate-50/90">
                            <td className="px-3 py-3 align-top">
                              <div className="font-bold text-slate-900">{q.code}</div>
                              <div
                                className="max-w-[180px] truncate text-[11px] text-slate-600"
                                title={q.customerName}
                              >
                                {q.customerName}
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-3 py-3 align-top">
                              <div className="font-semibold text-slate-800">
                                {q.winnerCarrierName}
                              </div>
                              <select
                                value={q.modal}
                                onChange={(e) =>
                                  updateQuoteField(q.id, 'modal', e.target.value as ModalType)
                                }
                                className="mt-1 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-700"
                              >
                                <option value="RODOVIÁRIO">RODOVIÁRIO</option>
                                <option value="AÉREO">AÉREO</option>
                              </select>
                            </td>

                            <td className="whitespace-nowrap px-3 py-3 align-top">
                              <input
                                type="date"
                                value={q.expeditionDate || ''}
                                onChange={(e) =>
                                  updateQuoteField(
                                    q.id,
                                    'expeditionDate',
                                    e.target.value ? e.target.value : null
                                  )
                                }
                                className="rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px] text-slate-800"
                              />
                              <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                                <Clock className="h-3 w-3" />
                                <input
                                  type="number"
                                  min={0}
                                  max={60}
                                  value={q.deliveryDays}
                                  onChange={(e) =>
                                    updateQuoteField(
                                      q.id,
                                      'deliveryDays',
                                      Number(e.target.value) || 0
                                    )
                                  }
                                  className="w-12 rounded border border-slate-200 px-1 py-0.5 text-[11px] font-semibold text-slate-800"
                                />
                                <span>d úteis</span>
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-3 py-3 align-top">
                              <input
                                type="text"
                                value={q.exitInvoiceNumber}
                                onChange={(e) =>
                                  updateQuoteField(q.id, 'exitInvoiceNumber', e.target.value)
                                }
                                placeholder="NF saída"
                                className="w-24 rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-800"
                              />
                              <input
                                type="text"
                                value={q.cteNumber}
                                onChange={(e) => updateQuoteField(q.id, 'cteNumber', e.target.value)}
                                placeholder="CT-e"
                                className="mt-1 block w-24 rounded border border-slate-200 px-2 py-1 text-[11px] text-slate-600"
                              />
                            </td>

                            <td className="whitespace-nowrap px-3 py-3 align-top">
                              <div className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-800">
                                <Calendar className="h-3.5 w-3.5 text-sky-600" />
                                {expectedDate ? formatDateBr(expectedDate) : 'sem saida'}
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-3 py-3 align-top">
                              <div className="text-[11px] text-slate-500">
                                Cot:{' '}
                                <strong className="text-slate-800">
                                  {formatCurrencyBrl(quotedVal)}
                                </strong>
                              </div>
                              <div className="mt-1 flex items-center gap-1">
                                <input
                                  type="number"
                                  step="0.01"
                                  value={q.billedPrice ?? ''}
                                  onChange={(e) =>
                                    updateQuoteField(
                                      q.id,
                                      'billedPrice',
                                      e.target.value === '' ? null : Number(e.target.value)
                                    )
                                  }
                                  placeholder="Cobrado"
                                  className="w-20 rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800"
                                />
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${auditBadgeStyle[audit]}`}
                                >
                                  {audit}
                                </span>
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-3 py-3 align-top">
                              <select
                                value={q.monitoringStatus}
                                onChange={(e) =>
                                  updateQuoteField(
                                    q.id,
                                    'monitoringStatus',
                                    e.target.value as MonitoringStatus
                                  )
                                }
                                className={`rounded-full px-2.5 py-1 text-[11px] font-bold outline-none ${
                                  statusBadgeStyle[q.monitoringStatus]
                                }`}
                              >
                                <option value="VALIDA">VALIDA</option>
                                <option value="Em ROTA">Em ROTA</option>
                                <option value="COBRAR">COBRAR</option>
                                <option value="FINALIZADO">FINALIZADO</option>
                                <option value="sem saida">sem saida</option>
                                <option value="INVALIDO">INVALIDO</option>
                              </select>
                            </td>

                            <td className="px-3 py-3 align-top">
                              <select
                                value={q.occurrenceCode ?? ''}
                                onChange={(e) =>
                                  updateQuoteField(
                                    q.id,
                                    'occurrenceCode',
                                    e.target.value === '' ? null : Number(e.target.value)
                                  )
                                }
                                className="max-w-[175px] rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px] text-slate-700"
                              >
                                <option value="">Sem ocorrência</option>
                                {OCCURRENCES.map((occ) => (
                                  <option key={occ.code} value={occ.code}>
                                    #{occ.code} — {occ.nature}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="whitespace-nowrap px-3 py-3 text-right align-top">
                              <button
                                type="button"
                                onClick={() => setActivePortalDrawerQuoteId(q.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                              >
                                <ExternalLink className="h-3.5 w-3.5 text-sky-600" />
                                Rastrear
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================================
              4. CADASTROS: TRANSPORTADORAS, CONTATOS & PORTAIS DE RASTREIO
          ================================================================== */}
          {activeNav === 'carriers' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Lista de Transportadoras */}
              <div className="space-y-4 lg:col-span-8">
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={carrierSearch}
                      onChange={(e) => setCarrierSearch(e.target.value)}
                      placeholder="Buscar transportadora, código, responsável ou e-mail..."
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-sky-500 focus:bg-white sm:text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setCarrierStatusFilter(st)}
                        className={`rounded-lg px-2.5 py-1.5 font-semibold transition ${
                          carrierStatusFilter === st
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st === 'ALL'
                          ? `Todas (${carriers.length})`
                          : st === 'ACTIVE'
                          ? `Ativas (${carriers.filter((c) => c.active).length})`
                          : `Inativas (${carriers.filter((c) => !c.active).length})`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {carriers
                    .filter((c) => {
                      if (carrierStatusFilter === 'ACTIVE' && !c.active) return false;
                      if (carrierStatusFilter === 'INACTIVE' && c.active) return false;
                      if (!carrierSearch.trim()) return true;
                      const hay = `${c.code} ${c.name} ${c.defaultEmails} ${c.sectorContacts
                        .map((s) => `${s.sector} ${s.person} ${s.contact}`)
                        .join(' ')}`.toLowerCase();
                      return hay.includes(carrierSearch.trim().toLowerCase());
                    })
                    .map((c) => {
                      const showPass = Boolean(visiblePasswords[c.code]);
                      return (
                        <div
                          key={c.code}
                          className={`flex flex-col justify-between rounded-xl border p-5 shadow-xs transition ${
                            c.active
                              ? 'border-slate-200 bg-white'
                              : 'border-slate-300 bg-slate-100/80 opacity-80'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-[11px] font-bold uppercase text-indigo-600">
                                    Cód. {c.code}
                                  </span>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                      c.active
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-rose-100 text-rose-800'
                                    }`}
                                  >
                                    {c.active ? 'ATIVA' : 'DESATIVADA'}
                                  </span>
                                </div>
                                <h3 className="mt-0.5 text-base font-bold text-slate-900">
                                  {c.name}
                                </h3>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextActive = !c.active;
                                    setCarriers((prev) =>
                                      prev.map((item) =>
                                        item.code === c.code ? { ...item, active: nextActive } : item
                                      )
                                    );
                                    if (!nextActive) {
                                      setSelectedCarrierCodes((prev) =>
                                        prev.filter((code) => code !== c.code)
                                      );
                                    }
                                  }}
                                  className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                                    c.active
                                      ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                      : 'bg-emerald-600 text-white hover:bg-emerald-500'
                                  }`}
                                >
                                  {c.active ? 'Desativar' : 'Reativar'}
                                </button>

                                {c.trackingUrl && (
                                  <a
                                    href={c.trackingUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                                    title="Abrir site de rastreio"
                                  >
                                    Site <ArrowUpRight className="h-3.5 w-3.5" />
                                  </a>
                                )}
                              </div>
                            </div>

                            <div>
                              <div className="text-[11px] font-bold uppercase text-slate-500">
                                E-mails de Cotação
                              </div>
                              <div className="mt-1 break-all rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-700">
                                {c.defaultEmails || 'Nenhum e-mail cadastrado'}
                              </div>
                            </div>

                            <div>
                              <div className="text-[11px] font-bold uppercase text-slate-500">
                                Contatos por Setor
                              </div>
                              <div className="mt-1.5 space-y-1.5 text-xs">
                                {c.sectorContacts.map((sc, idx) => (
                                  <div
                                    key={`${c.code}-${idx}`}
                                    className="rounded-lg border border-slate-200/70 bg-slate-50 px-3 py-2"
                                  >
                                    <div className="font-bold text-slate-800">
                                      {sc.sector} •{' '}
                                      <span className="font-semibold text-slate-600">
                                        {sc.person}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-slate-600">
                                      {sc.contact}
                                      {sc.email ? ` • ${sc.email}` : ''}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-700">Acesso ao Portal</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setVisiblePasswords((prev) => ({
                                    ...prev,
                                    [c.code]: !prev[c.code],
                                  }))
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900"
                              >
                                {showPass ? (
                                  <>
                                    <EyeOff className="h-3.5 w-3.5" /> Ocultar
                                  </>
                                ) : (
                                  <>
                                    <Eye className="h-3.5 w-3.5" /> Exibir credencial
                                  </>
                                )}
                              </button>
                            </div>
                            <div className="mt-1 font-mono text-[11px] text-slate-700">
                              Usuário: <strong>{c.portalLogin || '—'}</strong> • Senha:{' '}
                              <strong>
                                {showPass ? c.portalPassword || 'Pana@2026' : '••••••••'}
                              </strong>
                            </div>
                            {c.loginHint && (
                              <p className="mt-1 text-[11px] text-slate-500">{c.loginHint}</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Formulário: Adicionar Nova Transportadora */}
              <div className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
                <h3 className="text-base font-bold text-slate-900">Nova Transportadora</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Cadastre uma nova parceira para cotações, disparo de e-mail e rastreamento.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newCarrierName.trim()) return;
                    const maxNumericCode = carriers.reduce((max, item) => {
                      const n = Number(item.code);
                      return Number.isFinite(n) && n > max ? n : max;
                    }, 0);
                    const code = newCarrierCode.trim() || String(maxNumericCode + 1);
                    const cleanName = newCarrierName.trim().toUpperCase();
                    const formattedName = cleanName.startsWith(`${code} -`)
                      ? cleanName
                      : `${code} - ${cleanName}`;

                    setCarriers((prev) => [
                      ...prev,
                      {
                        code,
                        name: formattedName,
                        active: true,
                        defaultEmails: newCarrierEmails.trim(),
                        sectorContacts: [
                          {
                            sector: 'COMERCIAL/COTAÇÃO',
                            person: newCarrierPerson.trim().toUpperCase() || 'ATENDIMENTO',
                            contact:
                              newCarrierContact.trim() ||
                              newCarrierEmails.split(';')[0]?.trim() ||
                              '—',
                          },
                        ],
                        trackingUrl: newCarrierTrackingUrl.trim() || 'https://',
                        portalLogin: newCarrierLogin.trim() || 'PANAMEDICAL',
                        portalPassword: newCarrierPassword.trim() || 'Pana@2026',
                        loginHint:
                          newCarrierHint.trim() || 'Consultar por NF de saída ou CT-e.',
                      },
                    ]);
                    setSelectedCarrierCodes((prev) => [...prev, code]);
                    setNewCarrierCode('');
                    setNewCarrierName('');
                    setNewCarrierEmails('');
                    setNewCarrierPerson('');
                    setNewCarrierContact('');
                    setNewCarrierTrackingUrl('');
                    setNewCarrierLogin('');
                    setNewCarrierPassword('');
                    setNewCarrierHint('');
                  }}
                  className="mt-4 space-y-3 text-xs"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Código</label>
                      <input
                        type="text"
                        value={newCarrierCode}
                        onChange={(e) => setNewCarrierCode(e.target.value)}
                        placeholder={String(carriers.length + 1)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2 font-mono"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="mb-1 block font-bold text-slate-700">
                        Nome da Transportadora *
                      </label>
                      <input
                        type="text"
                        value={newCarrierName}
                        onChange={(e) => setNewCarrierName(e.target.value)}
                        placeholder="Ex: BRASPRESS"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 uppercase"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-bold text-slate-700">
                      E-mails de Cotação (separados por ;)
                    </label>
                    <input
                      type="text"
                      value={newCarrierEmails}
                      onChange={(e) => setNewCarrierEmails(e.target.value)}
                      placeholder="cotacao@transportadora.com.br;comercial@..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-[11px]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Responsável</label>
                      <input
                        type="text"
                        value={newCarrierPerson}
                        onChange={(e) => setNewCarrierPerson(e.target.value)}
                        placeholder="Ex: CAMILA"
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Telefone / WhatsApp</label>
                      <input
                        type="text"
                        value={newCarrierContact}
                        onChange={(e) => setNewCarrierContact(e.target.value)}
                        placeholder="(11) 99999-0000"
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-bold text-slate-700">
                      Link do Portal de Rastreio
                    </label>
                    <input
                      type="url"
                      value={newCarrierTrackingUrl}
                      onChange={(e) => setNewCarrierTrackingUrl(e.target.value)}
                      placeholder="https://portal.transportadora.com.br"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Login Portal</label>
                      <input
                        type="text"
                        value={newCarrierLogin}
                        onChange={(e) => setNewCarrierLogin(e.target.value)}
                        placeholder="PANAMEDICAL"
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2 font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Senha Portal</label>
                      <input
                        type="text"
                        value={newCarrierPassword}
                        onChange={(e) => setNewCarrierPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2 font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-bold text-slate-700">
                      Observação de Acesso / Rastreio
                    </label>
                    <input
                      type="text"
                      value={newCarrierHint}
                      onChange={(e) => setNewCarrierHint(e.target.value)}
                      placeholder="Ex: Pesquisar por CNPJ e número da NF"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 font-bold text-white hover:bg-sky-500"
                  >
                    <Plus className="h-4 w-4" />
                    Cadastrar Transportadora
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ==================================================================
              5. CADASTROS: SOLICITANTES / VENDEDORES (dSolicitantes)
          ================================================================== */}
          {activeNav === 'requesters' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Solicitantes & Vendedores (dSolicitantes)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Base de solicitantes de frete por setor (COMERCIAL, ATEC, ADM, ALMOXARIFADO).
                    </p>
                  </div>
                  <div className="relative w-full sm:w-60">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={reqSearch}
                      onChange={(e) => setReqSearch(e.target.value)}
                      placeholder="Filtrar nome ou setor..."
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
                      <tr>
                        <th className="px-3 py-2.5">Cód.</th>
                        <th className="px-3 py-2.5">Nome</th>
                        <th className="px-3 py-2.5">Setor / Categoria</th>
                        <th className="px-3 py-2.5">Cargo</th>
                        <th className="px-3 py-2.5">E-mail</th>
                        <th className="px-3 py-2.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {requesters
                        .filter(
                          (r) =>
                            !reqSearch.trim() ||
                            `${r.name} ${r.sector} ${r.sectorCategory} ${r.roleTitle}`
                              .toLowerCase()
                              .includes(reqSearch.toLowerCase())
                        )
                        .map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50">
                            <td className="px-3 py-2.5 font-mono text-xs text-slate-500">
                              {r.code}
                            </td>
                            <td className="px-3 py-2.5 font-bold text-slate-900">{r.name}</td>
                            <td className="px-3 py-2.5">
                              <span className="rounded bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">
                                {r.sector}
                              </span>
                              <span className="ml-1.5 text-xs text-slate-500">
                                {r.sectorCategory}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-xs text-slate-700">{r.roleTitle}</td>
                            <td className="px-3 py-2.5 text-xs text-slate-600">{r.email}</td>
                            <td className="px-3 py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setRequesters((prev) =>
                                    prev.map((item) =>
                                      item.id === r.id ? { ...item, active: !item.active } : item
                                    )
                                  )
                                }
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  r.active
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-200 text-slate-600'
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

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
                <h3 className="text-base font-bold text-slate-900">Novo Solicitante / Vendedor</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Adicione um solicitante para aparecer nas cotações e no disparo de e-mails.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!reqName.trim()) return;
                    const nextCode = Math.max(0, ...requesters.map((x) => x.code)) + 1;
                    setRequesters((prev) => [
                      ...prev,
                      {
                        id: `sol-${Date.now()}`,
                        code: nextCode,
                        name: reqName.trim().toUpperCase(),
                        email:
                          reqEmail.trim() ||
                          `${reqName.trim().toLowerCase().replace(/\s+/g, '.')}@panamedical.com.br`,
                        sector: reqSector,
                        sectorCategory: reqCategory.trim().toUpperCase() || `${reqSector} A`,
                        roleTitle: reqRoleTitle.trim().toUpperCase() || 'SOLICITANTE',
                        active: true,
                      },
                    ]);
                    setReqName('');
                    setReqEmail('');
                  }}
                  className="mt-4 space-y-3 text-xs"
                >
                  <div>
                    <label className="mb-1 block font-bold text-slate-700">Nome *</label>
                    <input
                      type="text"
                      value={reqName}
                      onChange={(e) => setReqName(e.target.value)}
                      placeholder="Ex: FERNANDA"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-slate-700">E-mail</label>
                    <input
                      type="email"
                      value={reqEmail}
                      onChange={(e) => setReqEmail(e.target.value)}
                      placeholder="fernanda@panamedical.com.br"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Setor</label>
                      <select
                        value={reqSector}
                        onChange={(e) => setReqSector(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
                      >
                        <option value="COMERCIAL">COMERCIAL</option>
                        <option value="ATEC">ATEC</option>
                        <option value="ADM">ADM</option>
                        <option value="ALMOXARIFADO">ALMOXARIFADO</option>
                        <option value="MARKETING">MARKETING</option>
                        <option value="FINANCEIRO">FINANCEIRO</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Cat. Setor</label>
                      <input
                        type="text"
                        value={reqCategory}
                        onChange={(e) => setReqCategory(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-slate-700">Cargo</label>
                    <input
                      type="text"
                      value={reqRoleTitle}
                      onChange={(e) => setReqRoleTitle(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 font-bold text-white hover:bg-sky-500"
                  >
                    <Plus className="h-4 w-4" />
                    Cadastrar Solicitante
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ==================================================================
              6. CADASTROS: CLIENTES (COMPRADORES) & REGRAS CNPJ ROSA
          ================================================================== */}
          {activeNav === 'clients' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Diretório de Clientes / Compradores & CNPJ ROSA
                    </h2>
                    <p className="text-xs text-slate-500">
                      Destinatários/compradores com regras de recebimento e sinalização crítica CNPJ ROSA.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-56">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={cliSearch}
                      onChange={(e) => setCliSearch(e.target.value)}
                      placeholder="Buscar CNPJ, cliente ou UF..."
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {clients
                    .filter(
                      (c) =>
                        !cliSearch.trim() ||
                        `${c.name} ${c.cnpj} ${c.city} ${c.uf}`
                          .toLowerCase()
                          .includes(cliSearch.toLowerCase())
                    )
                    .map((c) => (
                      <div
                        key={c.id}
                        className={`rounded-xl border p-4 text-xs ${
                          c.isRosa
                            ? 'border-pink-300 bg-pink-50/70'
                            : 'border-slate-200 bg-slate-50/50'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-slate-900">{c.name}</span>
                            <span className="ml-2 font-mono text-[11px] text-slate-600">
                              {c.cnpj}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-200">
                              <MapPin className="h-3 w-3 text-sky-600" />
                              {c.city} - {c.uf}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setClients((prev) =>
                                  prev.map((item) =>
                                    item.id === c.id
                                      ? {
                                          ...item,
                                          isRosa: !item.isRosa,
                                          rosaProblem:
                                            !item.isRosa && !item.rosaProblem
                                              ? 'FILA DE ESPERA NO RECEBIMENTO'
                                              : item.rosaProblem,
                                          rosaSolution:
                                            !item.isRosa && !item.rosaSolution
                                              ? 'Confirmar telefone do recebedor, horário de recebimento e setor responsável.'
                                              : item.rosaSolution,
                                        }
                                      : item
                                  )
                                )
                              }
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold transition ${
                                c.isRosa
                                  ? 'bg-pink-600 text-white hover:bg-pink-700'
                                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                              }`}
                            >
                              {c.isRosa ? 'CNPJ ROSA ATIVO' : 'Marcar ROSA'}
                            </button>
                          </div>
                        </div>

                        <p className="mt-2 text-slate-700">
                          <strong>Recebimento:</strong> {c.receivingNotes || 'Padrão comercial.'}
                        </p>

                        {c.isRosa && (
                          <div className="mt-2 rounded-lg border border-pink-200 bg-white/90 p-2.5 text-[11px] text-pink-950">
                            <div>
                              <strong className="text-rose-700">Problema:</strong> {c.rosaProblem}
                            </div>
                            <div className="mt-0.5">
                              <strong>Solução na cotação:</strong> {c.rosaSolution}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
                <h3 className="text-base font-bold text-slate-900">
                  Cadastrar Cliente / Comprador
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Cadastre o CNPJ e marque como ROSA caso haja fila ou restrição no recebimento.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!cliCnpj.trim() || !cliName.trim()) return;
                    setClients((prev) => [
                      {
                        id: `cli-${Date.now()}`,
                        cnpj: cliCnpj.trim(),
                        name: cliName.trim().toUpperCase(),
                        uf: cliUf.trim().toUpperCase() || 'SP',
                        city: cliCity.trim().toUpperCase() || 'SÃO PAULO',
                        receivingNotes: cliNotes.trim(),
                        isRosa: cliIsRosa,
                        rosaProblem: cliIsRosa
                          ? cliRosaProblem.trim() || 'FILA DE ESPERA NO RECEBIMENTO'
                          : '',
                        rosaSolution: cliIsRosa
                          ? cliRosaSolution.trim() ||
                            'Informar telefone do recebedor, horário e setor responsável.'
                          : '',
                      },
                      ...prev,
                    ]);
                    setCliCnpj('');
                    setCliName('');
                    setCliCity('');
                    setCliNotes('');
                    setCliIsRosa(false);
                    setCliRosaSolution('');
                  }}
                  className="mt-4 space-y-3 text-xs"
                >
                  <div>
                    <label className="mb-1 block font-bold text-slate-700">CNPJ / CPF *</label>
                    <input
                      type="text"
                      value={cliCnpj}
                      onChange={(e) => setCliCnpj(e.target.value)}
                      placeholder="00.000.000/0001-00"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-slate-700">
                      Razão Social / Cliente *
                    </label>
                    <input
                      type="text"
                      value={cliName}
                      onChange={(e) => setCliName(e.target.value)}
                      placeholder="Ex: HOSPITAL SANTA CASA"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="mb-1 block font-bold text-slate-700">Cidade</label>
                      <input
                        type="text"
                        value={cliCity}
                        onChange={(e) => setCliCity(e.target.value)}
                        placeholder="CAMPINAS"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">UF</label>
                      <input
                        type="text"
                        maxLength={2}
                        value={cliUf}
                        onChange={(e) => setCliUf(e.target.value.toUpperCase())}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 uppercase"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-slate-700">
                      Regras de Recebimento / Horários
                    </label>
                    <textarea
                      rows={2}
                      value={cliNotes}
                      onChange={(e) => setCliNotes(e.target.value)}
                      placeholder="Ex: Seg a Sex 08h–17h, A/C Almoxarifado..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-pink-200 bg-pink-50 p-3 font-bold text-pink-900">
                    <input
                      type="checkbox"
                      checked={cliIsRosa}
                      onChange={(e) => setCliIsRosa(e.target.checked)}
                      className="h-4 w-4 rounded border-pink-300 text-pink-600"
                    />
                    <span>Sinalizar como CNPJ ROSA (fila / restrição crítica)</span>
                  </label>

                  {cliIsRosa && (
                    <div className="space-y-2 rounded-xl border border-pink-200 bg-pink-50/50 p-3">
                      <div>
                        <label className="mb-1 block font-bold text-rose-800">Problema</label>
                        <input
                          type="text"
                          value={cliRosaProblem}
                          onChange={(e) => setCliRosaProblem(e.target.value)}
                          className="w-full rounded-lg border border-pink-300 bg-white px-3 py-1.5"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-bold text-rose-800">
                          Solução / Exigência na Cotação
                        </label>
                        <input
                          type="text"
                          value={cliRosaSolution}
                          onChange={(e) => setCliRosaSolution(e.target.value)}
                          placeholder="Pedir telefone do recebedor, horário e setor..."
                          className="w-full rounded-lg border border-pink-300 bg-white px-3 py-1.5"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 font-bold text-white hover:bg-sky-500"
                  >
                    <Plus className="h-4 w-4" />
                    Salvar Cliente
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ==================================================================
              7. CADASTROS: CAIXAS & FERIADOS (CAIXAS / dCaixas & dFeriados)
          ================================================================== */}
          {activeNav === 'boxes-holidays' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Catálogo de Caixas & Embalagens (CAIXAS / dCaixas)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Dimensões padrão (C x L x A), peso vazio e fornecedor.
                  </p>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-xs">
                    <thead className="bg-slate-50 font-bold text-slate-600">
                      <tr>
                        <th className="py-2 pr-2">Cód.</th>
                        <th className="px-2 py-2">Embalagem</th>
                        <th className="px-2 py-2">C x L x A</th>
                        <th className="px-2 py-2">Peso</th>
                        <th className="py-2 pl-2">Fornecedor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {boxes.map((b) => (
                        <tr key={b.id}>
                          <td className="py-2 pr-2 font-mono text-[11px] text-slate-500">{b.code}</td>
                          <td className="px-2 py-2 font-semibold text-slate-800">{b.name}</td>
                          <td className="px-2 py-2 text-slate-600">
                            {b.lengthCm} x {b.widthCm} x {b.heightCm} cm
                          </td>
                          <td className="px-2 py-2 text-slate-700">{b.weightKg} kg</td>
                          <td className="py-2 pl-2 text-slate-500">{b.supplier}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!boxName.trim()) return;
                    setBoxes((prev) => [
                      ...prev,
                      {
                        id: `box-${Date.now()}`,
                        code: boxCode.trim().toUpperCase() || `CX-${prev.length + 1}`,
                        name: boxName.trim(),
                        lengthCm: Number(boxL) || 30,
                        widthCm: Number(boxC) || 20,
                        heightCm: Number(boxA) || 15,
                        weightKg: Number(boxWeight) || 0.5,
                        supplier: boxSupplier.trim().toUpperCase() || 'NETEMBALAGENS',
                        valid: 'S',
                      },
                    ]);
                    setBoxName('');
                    setBoxCode('');
                  }}
                  className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 text-xs sm:grid-cols-4"
                >
                  <input
                    type="text"
                    value={boxName}
                    onChange={(e) => setBoxName(e.target.value)}
                    placeholder="Nome embalagem *"
                    className="col-span-2 rounded-lg border border-slate-300 px-2.5 py-1.5"
                    required
                  />
                  <input
                    type="text"
                    value={boxCode}
                    onChange={(e) => setBoxCode(e.target.value)}
                    placeholder="Cód."
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={boxWeight}
                    onChange={(e) => setBoxWeight(e.target.value)}
                    placeholder="Peso kg"
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                  <input
                    type="number"
                    value={boxL}
                    onChange={(e) => setBoxL(e.target.value)}
                    placeholder="C (cm)"
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                  <input
                    type="number"
                    value={boxC}
                    onChange={(e) => setBoxC(e.target.value)}
                    placeholder="L (cm)"
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                  <input
                    type="number"
                    value={boxA}
                    onChange={(e) => setBoxA(e.target.value)}
                    placeholder="A (cm)"
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-sky-600 px-3 py-1.5 font-bold text-white hover:bg-sky-500"
                  >
                    + Caixa
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Calendário de Feriados (dFeriados)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Descontados automaticamente no cálculo de previsão de entrega em dias úteis.
                  </p>
                </div>

                <div className="mt-4 max-h-64 divide-y divide-slate-100 overflow-y-auto text-xs">
                  {holidays.map((h) => (
                    <div
                      key={`${h.date}-${h.name}`}
                      className="flex items-center justify-between py-2"
                    >
                      <div>
                        <span className="font-mono font-bold text-slate-800">
                          {formatDateBr(h.date)}
                        </span>
                        <span className="ml-2 text-slate-700">{h.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setHolidays((prev) =>
                            prev.filter((item) => !(item.date === h.date && item.name === h.name))
                          )
                        }
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Remover feriado"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newHolidayDate || !newHolidayName.trim()) return;
                    const year = Number(newHolidayDate.slice(0, 4)) || 2026;
                    setHolidays((prev) => [
                      ...prev,
                      {
                        date: newHolidayDate,
                        name: newHolidayName.trim(),
                        weekday: 'dia útil',
                        year,
                      },
                    ]);
                    setNewHolidayName('');
                  }}
                  className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 text-xs sm:flex-row"
                >
                  <input
                    type="date"
                    value={newHolidayDate}
                    onChange={(e) => setNewHolidayDate(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2"
                    required
                  />
                  <input
                    type="text"
                    value={newHolidayName}
                    onChange={(e) => setNewHolidayName(e.target.value)}
                    placeholder="Nome do feriado"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
                    required
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-600 px-3.5 py-2 font-bold text-white hover:bg-emerald-500"
                  >
                    Adicionar
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ==================================================================
              8. INTELIGÊNCIA: RELATÓRIOS & ANÁLISES
          ================================================================== */}
          {activeNav === 'reports' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Relatórios Gerenciais • Cotações, Transportadoras & Faixas de Preço
                  </h2>
                  <p className="text-xs text-slate-500">
                    Análises consolidadas de volume por solicitante, competitividade das transportadoras e faixas de dispersão.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={exportReportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <Download className="h-4 w-4" />
                  Baixar CSV Consolidado
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Competitividade por Transportadora */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                    Desempenho por Transportadora
                  </h3>
                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-xs">
                      <thead className="bg-slate-50 font-bold text-slate-600">
                        <tr>
                          <th className="py-2 pr-2">Transportadora</th>
                          <th className="px-2 py-2 text-center">Cotações</th>
                          <th className="px-2 py-2 text-center">Vitórias</th>
                          <th className="px-2 py-2 text-right">Var. Média</th>
                          <th className="py-2 pl-2 text-right">Total Ganho</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {reportByCarrier.map((row) => (
                          <tr key={row.code}>
                            <td className="py-2 pr-2 font-semibold text-slate-800">{row.name}</td>
                            <td className="px-2 py-2 text-center">{row.quotedTimes}</td>
                            <td className="px-2 py-2 text-center font-bold text-emerald-700">
                              {row.wonTimes}
                            </td>
                            <td className="px-2 py-2 text-right font-mono">
                              {row.avgVariancePct !== null
                                ? `+${row.avgVariancePct.toFixed(1)}%`
                                : '—'}
                            </td>
                            <td className="py-2 pl-2 text-right font-bold text-slate-900">
                              {formatCurrencyBrl(row.totalWonFreight)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Faixas de Desempenho / Dispersão de Preço */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                    Faixas de Desempenho vs. Menor Preço
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Distribuição das propostas não vencedoras em relação ao menor valor da cotação.
                  </p>
                  <div className="mt-4 space-y-3">
                    {varianceBands.map((band) => (
                      <div key={band.label} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between font-semibold">
                          <span className="text-slate-800">{band.label}</span>
                          <span className="font-mono text-slate-600">
                            {band.count} ({band.sharePct.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            style={{ width: `${Math.min(100, band.sharePct)}%` }}
                            className="h-full rounded-full bg-sky-600"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Volume de Cotações por Solicitante / Vendedor */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                  Volume de Cotações & Valores por Solicitante / Vendedor
                </h3>
                <div className="mt-3 overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-xs sm:text-sm">
                    <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
                      <tr>
                        <th className="px-3 py-2.5">Solicitante</th>
                        <th className="px-3 py-2.5">Setor</th>
                        <th className="px-3 py-2.5 text-center">Qtd. Cotações</th>
                        <th className="px-3 py-2.5 text-center">Finalizadas</th>
                        <th className="px-3 py-2.5 text-right">Valor Mercadoria (NF)</th>
                        <th className="px-3 py-2.5 text-right">Total Fretes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reportByRequester.map((item) => (
                        <tr key={item.requester} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 font-bold text-slate-900">
                            {item.requester}
                          </td>
                          <td className="px-3 py-2.5">
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                              {item.sector}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center font-bold">{item.quotesCount}</td>
                          <td className="px-3 py-2.5 text-center text-emerald-700 font-semibold">
                            {item.finishedCount}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            {formatCurrencyBrl(item.totalInvoice)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-bold text-slate-900">
                            {formatCurrencyBrl(item.totalFreight)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ====================================================================
          DRAWER LATERAL: PORTAL DE RASTREIO & CONTATO DA TRANSPORTADORA
      ==================================================================== */}
      {portalDrawerQuote && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-2xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase text-sky-600">
                    Rastreio & Atendimento
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">
                    Cotação {portalDrawerQuote.code}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePortalDrawerQuoteId(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                <div>
                  <strong>Cliente:</strong> {portalDrawerQuote.customerName}
                </div>
                <div>
                  <strong>Transportadora Vencedora:</strong> {portalDrawerQuote.winnerCarrierName}
                </div>
                <div>
                  <strong>NF de Saída:</strong> {portalDrawerQuote.exitInvoiceNumber || 'Não informada'} •{' '}
                  <strong>CT-e:</strong> {portalDrawerQuote.cteNumber || 'Não informado'}
                </div>
                <div>
                  <strong>Previsão de Entrega:</strong>{' '}
                  {formatDateBr(
                    calculateExpectedDeliveryDate(
                      portalDrawerQuote.expeditionDate,
                      portalDrawerQuote.deliveryDays,
                      holidays
                    )
                  )}
                </div>
              </div>

              {(() => {
                const matched =
                  carriers.find((c) => c.name === portalDrawerQuote.winnerCarrierName) ||
                  carriers[0];
                if (!matched) return null;
                return (
                  <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/60 p-4 text-xs">
                    <div className="text-sm font-bold text-slate-900">{matched.name}</div>
                    <div className="text-slate-700">
                      {matched.sectorContacts[0]?.sector} — {matched.sectorContacts[0]?.person}
                    </div>
                    <div className="text-slate-700">
                      <strong>Contato:</strong> {matched.sectorContacts[0]?.contact}
                    </div>
                    <div className="rounded-lg border border-sky-100 bg-white p-2.5 text-slate-700">
                      <strong>Instrução de Login:</strong> {matched.loginHint}
                    </div>
                    <a
                      href={matched.trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-sky-500"
                    >
                      Abrir Site de Rastreio da Transportadora
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                );
              })()}
            </div>

            <button
              type="button"
              onClick={() => setActivePortalDrawerQuoteId(null)}
              className="mt-4 w-full rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: CRIAR / EDITAR COTAÇÃO COM ALERTA CNPJ ROSA AO VIVO
      ==================================================================== */}
      {isQuoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-2xs">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingQuoteId ? `Editar Cotação ${formCode}` : 'Nova Cotação de Frete'}
                </h2>
                <p className="text-xs text-slate-500">
                  Preencha os dados da solicitação, volumes (C x L x A x Peso) e propostas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsQuoteModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedRosaInForm && (
              <div className="mt-4 rounded-xl border-2 border-pink-500 bg-pink-50 p-4 text-xs text-pink-950">
                <div className="flex items-center gap-2 text-sm font-extrabold text-pink-700">
                  <AlertTriangle className="h-5 w-5 shrink-0" />
                  ALERTA CRÍTICO CNPJ ROSA DETECTADO ({selectedRosaInForm.cnpj})
                </div>
                <div className="mt-1 font-bold">
                  Cliente: {selectedRosaInForm.name} • {selectedRosaInForm.rosaProblem}
                </div>
                <p className="mt-1 leading-relaxed">{selectedRosaInForm.rosaSolution}</p>
              </div>
            )}

            <form onSubmit={handleSaveQuote} className="mt-5 space-y-6 text-xs sm:text-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Código</label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Data Solicitação
                  </label>
                  <input
                    type="date"
                    value={formRequestDate}
                    onChange={(e) => setFormRequestDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Solicitante</label>
                  <select
                    value={formRequester}
                    onChange={(e) => setFormRequester(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-semibold"
                  >
                    {requesters.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.sector})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Pagamento</label>
                  <select
                    value={formPaymentMode}
                    onChange={(e) => setFormPaymentMode(e.target.value as PaymentMode)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-semibold"
                  >
                    <option value="REMETENTE (CIF)">REMETENTE (CIF)</option>
                    <option value="DESTINATÁRIO (FOB)">DESTINATÁRIO (FOB)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    CNPJ Remetente
                  </label>
                  <input
                    type="text"
                    value={formSenderCnpj}
                    onChange={(e) => setFormSenderCnpj(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    CNPJ/CPF Destinatário
                  </label>
                  <input
                    type="text"
                    value={formRecipientCnpj}
                    onChange={(e) => setFormRecipientCnpj(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Cliente</label>
                  <input
                    type="text"
                    value={formCustomerName}
                    onChange={(e) => setFormCustomerName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-semibold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Cidade Destino
                  </label>
                  <input
                    type="text"
                    value={formDestCity}
                    onChange={(e) => setFormDestCity(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">UF</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={formDestUf}
                    onChange={(e) => setFormDestUf(e.target.value.toUpperCase())}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 uppercase"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Preferência
                  </label>
                  <select
                    value={formPreference}
                    onChange={(e) => setFormPreference(e.target.value as PreferenceType)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-semibold"
                  >
                    <option value="PREÇO">PREÇO</option>
                    <option value="PRAZO">PRAZO</option>
                    <option value="PREÇO/PRAZO">PREÇO/PRAZO</option>
                    <option value="OUTROS">OUTROS</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Valor NF (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formInvoiceValue}
                    onChange={(e) => setFormInvoiceValue(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Conteúdo / Mercadoria
                  </label>
                  <input
                    type="text"
                    value={formCargoContent}
                    onChange={(e) => setFormCargoContent(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Embalagem</label>
                  <select
                    value={formBoxType}
                    onChange={(e) => setFormBoxType(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-semibold"
                  >
                    {boxes.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Data Expedição
                  </label>
                  <input
                    type="date"
                    value={formExpeditionDate}
                    onChange={(e) => setFormExpeditionDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Prazo (dias úteis)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={formDeliveryDays}
                    onChange={(e) => setFormDeliveryDays(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Modal</label>
                  <select
                    value={formModal}
                    onChange={(e) => setFormModal(e.target.value as ModalType)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold"
                  >
                    <option value="RODOVIÁRIO">RODOVIÁRIO</option>
                    <option value="AÉREO">AÉREO</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-sky-800">
                    Previsão Calculada
                  </label>
                  <div className="flex h-[38px] items-center rounded-lg border border-sky-200 bg-sky-50 px-3 text-xs font-bold text-sky-900">
                    {formatDateBr(
                      calculateExpectedDeliveryDate(
                        formExpeditionDate || null,
                        formDeliveryDays,
                        holidays
                      )
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase text-slate-700">
                    Volumes (C x L x A cm • Peso kg) — Total:{' '}
                    <span className="text-sky-700">
                      {formVolumes.length} vol • {getTotalWeightKg(formVolumes).toFixed(2)} kg •{' '}
                      {getTotalCubageM3(formVolumes).toFixed(4)} m³
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormVolumes((prev) => [
                        ...prev,
                        {
                          id: `fv-${Date.now()}-${prev.length}`,
                          lengthCm: 35,
                          widthCm: 25,
                          heightCm: 15,
                          weightKg: 1.5,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Adicionar Volume
                  </button>
                </div>

                <div className="space-y-2">
                  {formVolumes.map((vol, idx) => (
                    <div
                      key={vol.id}
                      className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 sm:grid-cols-6 sm:items-center"
                    >
                      <span className="text-xs font-bold text-slate-600">Volume {idx + 1}</span>
                      <input
                        type="number"
                        value={vol.lengthCm}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setFormVolumes((prev) =>
                            prev.map((item) =>
                              item.id === vol.id ? { ...item, lengthCm: val } : item
                            )
                          );
                        }}
                        placeholder="Comp (cm)"
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                      />
                      <input
                        type="number"
                        value={vol.widthCm}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setFormVolumes((prev) =>
                            prev.map((item) =>
                              item.id === vol.id ? { ...item, widthCm: val } : item
                            )
                          );
                        }}
                        placeholder="Larg (cm)"
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                      />
                      <input
                        type="number"
                        value={vol.heightCm}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setFormVolumes((prev) =>
                            prev.map((item) =>
                              item.id === vol.id ? { ...item, heightCm: val } : item
                            )
                          );
                        }}
                        placeholder="Alt (cm)"
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={vol.weightKg}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setFormVolumes((prev) =>
                            prev.map((item) =>
                              item.id === vol.id ? { ...item, weightKg: val } : item
                            )
                          );
                        }}
                        placeholder="Peso (kg)"
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                      />
                      <div className="flex items-center justify-between gap-2 sm:justify-end">
                        <span className="font-mono text-[11px] text-slate-500">
                          {getVolumeCubageM3(vol).toFixed(4)} m³
                        </span>
                        {formVolumes.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormVolumes((prev) => prev.filter((item) => item.id !== vol.id))
                            }
                            className="rounded p-1 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Transportadora Vencedora
                  </label>
                  <select
                    value={formWinner}
                    onChange={(e) => setFormWinner(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-semibold"
                  >
                    {formProposals.map((p) => (
                      <option key={p.carrierCode} value={p.carrierName}>
                        {p.carrierName} ({formatCurrencyBrl(p.price)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    RENEGOCIAÇÃO (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formRenegotiation}
                    onChange={(e) => setFormRenegotiation(e.target.value)}
                    placeholder="Opcional"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Obs. ao Transportador
                  </label>
                  <input
                    type="text"
                    value={formCarrierNote}
                    onChange={(e) => setFormCarrierNote(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setIsQuoteModalOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-sky-500"
                >
                  {editingQuoteId ? 'Salvar Alterações' : 'Salvar Cotação'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;