-- 1. Fix notifications RLS so admins & department officials can send notifications to citizens
DROP POLICY IF EXISTS "Users read and update own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Authenticated users can create notifications" ON public.notifications;

CREATE POLICY "Users read own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can create notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- 2. Notify all Admins automatically when a new complaint is registered
CREATE OR REPLACE FUNCTION public.notify_admins_on_complaint()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, complaint_id, title, message)
  SELECT
    p.id,
    NEW.id,
    'New Complaint: ' || NEW.complaint_code,
    NEW.title || ' (' || NEW.ward_area || ')'
  FROM public.profiles p
  WHERE p.role = 'admin'
    AND p.id <> NEW.citizen_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_admins_on_complaint ON public.complaints;
CREATE TRIGGER trg_notify_admins_on_complaint
  AFTER INSERT ON public.complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admins_on_complaint();

-- 3. Notify Department Officials automatically when a complaint is assigned to their department
CREATE OR REPLACE FUNCTION public.notify_dept_on_assignment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.assigned_department_id IS NOT NULL
     AND (OLD.assigned_department_id IS DISTINCT FROM NEW.assigned_department_id) THEN
    INSERT INTO public.notifications (user_id, complaint_id, title, message)
    SELECT
      p.id,
      NEW.id,
      'Assigned: ' || NEW.complaint_code,
      NEW.title || ' (' || NEW.ward_area || ') assigned to your department.'
    FROM public.profiles p
    WHERE p.role = 'department'
      AND p.department_id = NEW.assigned_department_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_dept_on_assignment ON public.complaints;
CREATE TRIGGER trg_notify_dept_on_assignment
  AFTER UPDATE ON public.complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_dept_on_assignment();

-- 4. Enable realtime broadcasts for notifications
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
