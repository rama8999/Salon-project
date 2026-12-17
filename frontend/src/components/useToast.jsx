import { useState } from "react";

// const [toast, showToast] = useToast();   ->   {toast}  ...  showToast("Saved", "success")
export default function useToast() {
  const [t, setT] = useState(null);

  function show(message, type = "success") {
    setT({ message, type });
    setTimeout(() => setT(null), 3000);
  }

  const node = t ? (
    <div className={`alert alert-${t.type} position-fixed top-0 end-0 m-3 shadow`} style={{ zIndex: 2000 }}>
      {t.message}
    </div>
  ) : null;

  return [node, show];
}
