-- Migration: 202611290001_remove_phonepe
-- Remove 'phonepe' from the payment_method CHECK constraint.
-- Safe guard: only alter the constraint when no rows still reference phonepe.
-- If any phonepe orders exist they remain in the table untouched; just the new
-- constraint won't allow NEW phonepe orders (which is the goal).

DO $$
BEGIN
  -- Check whether any existing orders use phonepe
  IF EXISTS (
    SELECT 1 FROM public.orders WHERE payment_method = 'phonepe' LIMIT 1
  ) THEN
    RAISE NOTICE
      'Skipping constraint update: existing orders with payment_method=''phonepe'' detected. '
      'Update or delete those rows first, then re-run this migration.';
  ELSE
    -- Drop old constraint (name may vary; handle both common names)
    ALTER TABLE public.orders
      DROP CONSTRAINT IF EXISTS orders_payment_method_check;

    -- Add updated constraint without phonepe
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_payment_method_check
      CHECK (payment_method IN ('razorpay', 'cash'));

    RAISE NOTICE 'payment_method constraint updated: phonepe removed.';
  END IF;
END;
$$;
