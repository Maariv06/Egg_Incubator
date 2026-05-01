import React,{useState} from 'react'
import axios from 'axios'
import {toast} from 'react-toastify'

const CreateBill = ()=>{

const [bill,setBill] = useState({

customerDetails:{
name:'',
phone:'',
address:''
},

products:[
{ name:'', quantity:1, price:0 }
],

gst:12,
discount:0

})


const addProduct = ()=>{

setBill({
...bill,
products:[
...bill.products,
{ name:'', quantity:1, price:0 }
]
})

}


const saveBill = async()=>{

try{

const token = localStorage.getItem('token')

await axios.post(
'http://localhost:5000/api/billing/create',
bill,
{ headers:{'x-auth-token':token}}
)

toast.success("Bill Created")

}catch(err){

toast.error("Failed")

}

}


return(

<div>

<h2>Create Manual Bill</h2>

<input
placeholder="Customer Name"
/>

<input
placeholder="Phone"
/>

<input
placeholder="Address"
/>

<button onClick={addProduct}>
Add Product
</button>

<button onClick={saveBill}>
Save Bill
</button>

</div>

)

}

export default CreateBill;