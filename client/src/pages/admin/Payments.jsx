import CrudPage from "./CrudPage";
export default function Payments(){return <CrudPage title="Payments" resource="payments" description="Record customer payments received." fields={[{"name": "date", "label": "Payment date", "type": "date"}, {"name": "customerName", "label": "Customer name", "type": "text"}, {"name": "amount", "label": "Amount received (â‚¹)", "type": "number"}, {"name": "mode", "label": "Payment mode", "type": "select", "options": ["Cash", "UPI", "Bank transfer", "Cheque", "Other"]}, {"name": "reference", "label": "Reference / notes", "type": "text"}]}/>}


