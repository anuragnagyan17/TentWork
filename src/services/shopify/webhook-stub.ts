/**
 * Post-Checkout Order Association (Webhook Stub)
 *
 * When a customer completes checkout on Shopify:
 * 1. Shopify fires an `orders/create` webhook to our backend.
 * 2. The webhook handler inspects each `line_item.properties` for `_configurationId`.
 * 3. Using `_configurationId`, the backend fetches the full serialized `ConfiguratorState`
 *    JSON and the generated production PDF from object storage (S3 / Shopify Files).
 * 4. The backend attaches those URLs to the Shopify Order via the Admin GraphQL API
 *    (`metafieldsSet` on `order` or `orderUpdate` note), so production ops can
 *    download exact print-ready specs for every order.
 */
export interface ShopifyOrderLineItem {
  id: string;
  properties: Array<{ name: string; value: string }>;
}

export async function handleOrderCreatedWebhook(lineItems: ShopifyOrderLineItem[]): Promise<void> {
  for (const item of lineItems) {
    const configProp = item.properties.find((p) => p.name === '_configurationId');
    if (!configProp) continue;
    console.info(
      `[WebhookStub] Attaching stored config JSON + PDF for _configurationId=${configProp.value} to order line ${item.id}`
    );
  }
}
