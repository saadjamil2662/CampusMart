create index buyer_history on orders(buyer_id,id desc);
create index inventory on products(vendor_id,id desc);
create index purchases on order_items(product_id,order_id);
create index prices on products(price_cents,id) where status='published';
create index subjects on products(category_id,id);
create index saved on wishlist_items(product_id);
create index authors on reviews(user_id);
create index logins on sessions(user_id);
create index branches on categories(parent_id);