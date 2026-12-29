import CrudPage from "./CrudPage";
export default function Ledger(){return <CrudPage title="Ledger" resource="ledger" description="Record customer debit and credit entries. Use positive amounts and select the entry type." fields={[{"name": "date", "label": "Entry date", "type": "date"}, {"name": "customerName", "label": "Customer name", "type": "text"}, {"name": "type", "label": "Entry type", "type": "select", "options": ["Debit", "Credit"]}, {"name": "amount", "label": "Amount (â‚¹)", "type": "number"}, {"name": "description", "label": "Description", "type": "text"}]}/>}


