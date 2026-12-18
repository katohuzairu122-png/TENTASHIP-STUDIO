/** Assemble the entire rehearsal router before its first request builds Hono's matcher. */
export async function assembleFg5dRouter({load,router,errorHandler}) {
 const {platformTidcsCopyReviewRoutes}=await load('tidcs/copy-review.routes.ts');
 const {platformTidcsProjectRoutes}=await load('tidcs/projects.routes.ts');
 const {platformTidcsAttachmentSelectionRoutes}=await load('tidcs/attachment-selection.routes.ts');
 const app=new router.constructor();
 app.onError(errorHandler);
 app.route('/api/v1/platform/tidcs-attachments',router);
 app.route('/api/v1/platform/tidcs-copy-review',platformTidcsCopyReviewRoutes);
 app.route('/api/v1/platform/tidcs/projects',platformTidcsProjectRoutes);
 app.route('/api/v1/platform/tidcs-attachment-selection',platformTidcsAttachmentSelectionRoutes);
 return app;
}
