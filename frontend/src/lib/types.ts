export type Role = "analyst" | "user" | "admin";
export type Stage = "lead" | "qualification" | "proposal" | "negotiation" | "won" | "lost";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: Role;
}

export interface RefItem {
  id: number;
  name: string;
}

export interface ManagerItem {
  id: number;
  full_name: string;
}

export interface ServiceItem extends RefItem {
  group_name: string | null;
}

export interface Refs {
  segments: RefItem[];
  services: ServiceItem[];
  filter_segments?: (RefItem & { is_active: boolean })[];
  filter_services?: (ServiceItem & { is_active: boolean })[];
  managers: ManagerItem[];
  filter_managers?: (ManagerItem & { is_active: boolean })[];
  stages: { id: Stage; name: string; probability: number }[];
  payment_types: RefItem[];
  assessment_statuses: RefItem[];
  project_indicators: RefItem[];
  customer_stages: { id: number; name: string; probability: number }[];
  cost_articles: RefItem[];
  cost_types: RefItem[];
  revenue_statuses: RefItem[];
  cost_statuses: RefItem[];
  roles: { id: Role; name: string }[];
  project_field_labels?: Record<string, string>;
}

export interface ClientItem {
  id: number;
  name: string;
  inn: string;
  segment: RefItem;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  client: RefItem;
  client_inn?: string;
  segment: RefItem;
  manager: ManagerItem;
  service: ServiceItem;
  stage: Stage | null;
  readonly stage_scheme?: "legacy" | "customer";
  amount: string;
  cost: string;
  margin: string;
  revenue?: string;
  financial_costs?: string;
  profit?: string;
  last_revenue_month?: string | null;
  margin_pct: number | null;
  probability: number;
  start_date: string;
  expected_close_date: string;
  closed_at: string | null;
  payment_type: RefItem | null;
  customer_stage: RefItem | null;
  indicator: RefItem | null;
  accepted_for_forecast: boolean;
  assessment_status: RefItem | null;
  subsidiary_implementation: boolean;
  management_control: boolean;
  is_industry_solution: boolean;
  industry_manager: string | null;
  industry_project_number: string | null;
  implementation_year: number | null;
  project_status: string | null;
  realized_work: string;
  period_plan: string;
  created_at: string;
  updated_at: string;
  financial_entries: FinancialEntry[];
  archived_at?: string | null;
  visited_stage_probabilities?: Record<string, number | null>;
}

export interface FinancialEntry {
  id?: number;
  kind: "revenue" | "cost";
  year: number;
  month: number;
  amount: string;
  vat_included: boolean;
  reference_id?: number;
  status_id?: number;
  article_id?: number;
  cost_type_id?: number;
  status?: RefItem;
  article?: RefItem | null;
  cost_type?: RefItem | null;
}

export interface ProjectPage {
  items: Project[];
  total: number;
  page: number;
  size: number;
  stage_scope?: "all" | "legacy";
  scope_note?: string | null;
}

export type KpiKey = "funnel" | "projects" | "won_ytd";
export type GroupBy = "segment" | "service" | "manager" | "stage";

export interface KpiItem {
  key: KpiKey;
  title: string;
  unit: "rub" | "count";
  value: number;
  previous: number;
  delta_pct: number | null;
}

export interface AnalyticsScope {
  stage_scope?: "legacy" | "all";
  scope_note?: string;
}

export interface KpiResponse extends AnalyticsScope {
  as_of: string;
  previous_as_of: string;
  items: KpiItem[];
}

export interface TrendResponse extends AnalyticsScope {
  metric: "funnel" | "projects";
  history: { date: string; value: number }[];
  forecast: { date: string; value: number; lower: number; upper: number }[];
  method: string;
}

export interface BreakdownResponse extends AnalyticsScope {
  metric: KpiKey;
  group_by: GroupBy;
  items: { key: string; label: string; value: number }[];
}

export type WidgetType = "kpi" | "trend" | "breakdown" | "projects" | "profit" | "failures";
export type ChartKind = "bar" | "hbar" | "donut" | "pie" | "line" | "table";

export interface WidgetConfig {
  forecast_model?: "none" | "probability" | "linear" | "exponential";
  metric?: KpiKey;
  group_by?: GroupBy;
  chart?: ChartKind;
  weeks?: number;
  year?: number;
  months?: number[];
  horizon?: number;
  limit?: number;
}

export interface Widget {
  id: string;
  type: WidgetType;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  config: WidgetConfig;
}

export interface DashboardFilters {
  segment_ids: number[];
  service_ids: number[];
  manager_ids: number[];
}

export interface Dashboard {
  id: number;
  name: string;
  owner: ManagerItem;
  widgets: Widget[];
  filters: DashboardFilters;
  is_shared: boolean;
  editable: boolean;
  updated_at: string;
}

export interface PipelineGroup {
  key: string;
  label: string;
  count: number;
  amount: number;
  weighted_amount: number;
}

export interface PipelineStage extends PipelineGroup {
  probability: number | null;
  avg_days: number | null;
  median_days?: number | null;
  mode_days?: number[];
  visits?: number;
}

export interface PipelineResponse {
  as_of: string;
  totals: { count: number; amount: number; weighted_amount: number; revenue: number; weighted_revenue: number };
  by_stage: PipelineStage[];
  by_manager: PipelineGroup[];
  by_segment: PipelineGroup[];
  by_service: PipelineGroup[];
}

export type ChangeIndicator =
  | "new" | "removed" | "stage_up" | "stage_down" | "revenue_up" | "revenue_down" | "industry" | "implemented";

export interface PeriodChangesResponse {
  date_from: string;
  date_to: string;
  labels: Record<ChangeIndicator, string>;
  counts: Record<ChangeIndicator, number>;
  items: { project_id: number; indicators: ChangeIndicator[] }[];
}

export interface ProfitRow {
  key: string;
  label: string;
  count: number;
  revenue: number;
  costs: number;
  profit: number;
  margin_pct: number | null;
}

export interface ProfitResponse {
  groups: ProfitRow[];
  total: ProfitRow;
  items: { project_id: number; name: string; client: string; stage: string; status: string;
    revenue: number; costs: number; profit: number; margin_pct: number | null }[];
}

export interface FailureGroup { label: string; count: number; amount: number }

export interface FailuresResponse {
  total: number;
  by_reason: (FailureGroup & { key: string })[];
  by_stage: FailureGroup[];
  by_segment: FailureGroup[];
  by_manager: FailureGroup[];
  items: { project_id: number; name: string; client: string; reason: string; reason_label: string; stage: string;
    segment: string; manager: string; amount: number; days_on_stage: number | null; archived_at: string | null }[];
  stall_rule: string;
}
