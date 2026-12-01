-- Drop the existing SET NULL foreign key and recreate it with cascading deletes.
ALTER TABLE "Product"
DROP CONSTRAINT "Product_catalogId_fkey";

ALTER TABLE "Product"
ADD CONSTRAINT "Product_catalogId_fkey"
FOREIGN KEY ("catalogId") REFERENCES "Catalog"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
