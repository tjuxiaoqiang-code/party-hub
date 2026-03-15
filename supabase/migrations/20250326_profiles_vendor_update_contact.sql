-- Allow vendors to update buyer contact info (email, phone, address) when they have orders with that buyer
create policy "Sellers can update buyer contact info"
  on profiles for update
  using (
    auth.uid() = id
    or exists (
      select 1 from orders
      where buyer_id = profiles.id and seller_id = auth.uid()
    )
  );
