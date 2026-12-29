import CrudPage from "./CrudPage";
export default function Orders(){return <CrudPage title="Orders" resource="orders" description="Record customer orders and order amounts." fields={[{"name": "orderNumber", "label": "Order number", "type": "text"}, {"name": "customerName", "label": "Customer name", "type": "text"}, {"name": "phone", "label": "Phone number", "type": "tel"}, {"name": "items", "label": "Materials / items", "type": "textarea"}, {"name": "amount", "label": "Order amount (â‚¹)", "type": "number"}, {"name": "status", "label": "Order status", "type": "select", "options": ["Pending", "Confirmed", "Dispatched", "Delivered", "Cancelled"]}]}/>}


