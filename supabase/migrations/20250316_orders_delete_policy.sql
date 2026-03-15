-- Allow sellers to delete their own orders
create policy "Sellers can delete own orders" on orders for delete using (auth.uid() = seller_id);
