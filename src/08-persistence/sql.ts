/** Internal, parameterized PostgreSQL contract. The host supplies one transaction-bound executor. */
export interface SqlResult { rows: readonly Record<string, unknown>[]; rowCount: number }
export interface SqlTransaction { query(text: string, values?: readonly unknown[]): Promise<SqlResult> }
export interface SqlDatabase { transaction<T>(work: (tx: SqlTransaction) => Promise<T>): Promise<T> }
export const sql = Object.freeze({
 lockReview: 'SELECT revision, record FROM tidcs_preparation_reviews WHERE campaign_id = $1 FOR UPDATE',
 insertReview: 'INSERT INTO tidcs_preparation_reviews (campaign_id, revision, record) VALUES ($1, $2, $3::jsonb) ON CONFLICT (campaign_id) DO NOTHING',
 updateReview: 'UPDATE tidcs_preparation_reviews SET revision = $2, record = $3::jsonb WHERE campaign_id = $1 AND revision = $4',
 insertEvent: 'INSERT INTO tidcs_preparation_events (campaign_id, revision, event) VALUES ($1, $2, $3::jsonb)',
 lockProduct: 'SELECT revision FROM tidcs_product_metadata_heads WHERE product_id = $1 FOR UPDATE',
 initProduct: 'INSERT INTO tidcs_product_metadata_heads (product_id, revision) VALUES ($1, 0) ON CONFLICT (product_id) DO NOTHING',
 updateProduct: 'UPDATE tidcs_product_metadata_heads SET revision = $2 WHERE product_id = $1 AND revision = $3',
 insertProductVersion: 'INSERT INTO tidcs_product_metadata_versions (product_id, revision, record, actor_id, recorded_at_ms) VALUES ($1, $2, $3::jsonb, $4, $5)',
 listProductVersions: 'SELECT revision, record, actor_id, recorded_at_ms FROM tidcs_product_metadata_versions WHERE product_id = $1 AND revision < $2::bigint ORDER BY revision DESC LIMIT $3',
});
export function one(result: SqlResult, error = 'PERSISTENCE_CONFLICT'): void { if (result.rowCount !== 1) throw Error(error); }
