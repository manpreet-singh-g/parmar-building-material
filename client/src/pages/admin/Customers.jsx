import CrudPage from "./CrudPage";
export default function Customers(){return <CrudPage title="Customers" resource="customers" description="Store customer contact details." fields={[{"name": "name", "label": "Customer name", "type": "text"}, {"name": "phone", "label": "Phone number", "type": "tel"}, {"name": "address", "label": "Address", "type": "text"}, {"name": "notes", "label": "Notes", "type": "textarea"}]}/>}


