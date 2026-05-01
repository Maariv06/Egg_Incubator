import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const PrintBill = () => {

const { id } = useParams();
const [bill,setBill]=useState(null)

useEffect(()=>{
fetchBill()
},[])

const fetchBill=async()=>{

const token=localStorage.getItem("token")

const res=await axios.get(`http://localhost:5000/api/billing/${id}`,{
headers:{ "x-auth-token":token }
})

setBill(res.data)

}

/* 🔥 THIS IS THE CODE YOU ASKED ABOUT */
useEffect(()=>{
if(bill){
setTimeout(()=>{
window.print()
},500)
}
},[bill])

if(!bill) return <div>Loading...</div>

return(

<div style={{padding:"40px"}}>

<h2>Invoice - {bill.billNumber}</h2>

<p><b>Customer:</b> {bill.customerDetails.name}</p>
<p><b>Phone:</b> {bill.customerDetails.phone}</p>
<p><b>Address:</b> {bill.customerDetails.address}</p>

<table border="1" cellPadding="10" style={{width:"100%",marginTop:"20px"}}>

<thead>
<tr>
<th>No</th>
<th>Product</th>
<th>Qty</th>
<th>Price</th>
<th>Total</th>
</tr>
</thead>

<tbody>

{bill.products.map((p,i)=>(
<tr key={i}>
<td>{i+1}</td>
<td>{p.name}</td>
<td>{p.quantity}</td>
<td>{p.price}</td>
<td>{p.total}</td>
</tr>
))}

</tbody>

</table>

<h3 style={{marginTop:"20px"}}>Grand Total : ₹{bill.grandTotal}</h3>

</div>

)

}

export default PrintBill;