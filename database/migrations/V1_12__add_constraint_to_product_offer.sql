ALTER TABLE product_offers
  ADD CONSTRAINT fk_product_offer_platform
    FOREIGN KEY (product_id, platform_id)
      REFERENCES product_platforms(product_id, platform_id),

  ADD CONSTRAINT fk_product_offer_region
    FOREIGN KEY (product_id, region_id)
      REFERENCES product_region(product_id, region_id);
