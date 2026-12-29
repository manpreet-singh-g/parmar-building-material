import CrudPage from "./CrudPage";
export default function Dispatch(){return <CrudPage title="Dispatch" resource="dispatch" description="Track material dispatch and delivery details." fields={[{"name": "orderNumber", "label": "Order number", "type": "text"}, {"name": "customerName", "label": "Customer name", "type": "text"}, {"name": "material", "label": "Material", "type": "text"}, {"name": "quantity", "label": "Quantity", "type": "number"}, {"name": "vehicle", "label": "Vehicle / driver details", "type": "text"}, {"name": "status", "label": "Dispatch status", "type": "select", "options": ["Pending", "Loaded", "On the way", "Delivered"]}]}/>}


