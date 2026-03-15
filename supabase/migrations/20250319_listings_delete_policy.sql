-- Sellers can delete own listings
create policy "Sellers can delete own listings" on listings for delete using (seller_id = auth.uid());
