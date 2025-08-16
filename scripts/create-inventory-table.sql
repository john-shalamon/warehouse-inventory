-- Create the inventory_items table
CREATE TABLE inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  supplier TEXT,
  min_threshold INTEGER NOT NULL DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adding sample inventory data for testing
INSERT INTO inventory_items (name, quantity, supplier, min_threshold) VALUES
  ('Screwdriver Set', 25, 'ToolCorp', 10),
  ('Safety Helmets', 8, 'SafetyFirst', 15),
  ('Drill Bits', 45, 'ToolCorp', 20),
  ('Work Gloves', 12, 'SafetyFirst', 10),
  ('Measuring Tape', 18, 'MeasurePro', 5),
  ('Wire Strippers', 6, 'ElectroTools', 8);
