import CrudPage from "./CrudPage";
export default function Enquiries(){return <CrudPage title="Enquiries" resource="enquiries" description="View enquiries submitted through the public website or add one manually." fields={[{"name": "name", "label": "Customer name", "type": "text"}, {"name": "phone", "label": "Phone number", "type": "tel"}, {"name": "email", "label": "Email", "type": "email"}, {"name": "message", "label": "Enquiry details", "type": "textarea"}]}/>}


