'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'
import { invalidateSegmentCacheEntries } from "next/dist/client/components/segment-cache/cache";

export default function organizationDashboard() {
    const [redraw, setRedraw] = React.useState(0);
    const [cat, setCats] = React.useState([])
    const [savedCategoryItems, setSavedCategoryItems] = React.useState([])
    const [newCategoryItems, setNewCategoryItems] = React.useState([
        {
            "id": crypto.randomUUID(),
            "name": "",
            "minimumPrice": "",
            "maximumPrice": ""
        }
    ])

    const updateCategoryItem = (id, field, newVal) => {
        console.log("The issue is coming from updateCategoryItem.")
        setNewCategoryItems(prevItems =>
            prevItems.map(item => {
                if(item.id === id) {
                    return {...item, [field]: newVal}
                } else {
                    return item
                }
            }
            )
        )
    }

    const addCategory = async (formData) => {
        const categoryName = formData.get("catName")
        let payload = {"name": categoryName}
            const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/addCategory", 
                {
                    method: "POST",
                    body: JSON.stringify(payload),
                }).then((response) => response)
            await categories()
            setRedraw(redraw + 1)  
        // if (categoryName.value != "") {
        //     let payload = {"name": categoryName.value}
        //     const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/addCategory", 
        //         {
        //             method: "POST",
        //             body: JSON.stringify(payload),
        //         }).then((response) => response)
        //     await categories()
        //     setRedraw(redraw + 1)  
        // }
    }

    const removeCategory = async (formData) => {
        const categoryName = formData.get("catName")
        // if (categoryName.value != "") {
            let payload = {"name": categoryName}
            const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/removeCategory", 
                {
                    method: "POST",
                    body: JSON.stringify(payload),
                }).then((response) => response)
            await categories()
            setRedraw(redraw + 1)  
        // }
    }

    const categories = async () => {
        try {
            const response = await fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showOrganizationDashboard", 
                {"method": "POST"}
            )
            let result = await response.json()
            console.log(JSON.parse(result.body))
            setCats(JSON.parse(result.body))
        } catch (error) {
            console.log(error)
        }
        
    }

    const addCategoryItem = () => {
        console.log("The issue is coming from addCategoryItem.")
        setNewCategoryItems(prevItems => [
            ...prevItems,
            {
                "id": crypto.randomUUID(),
                "name": "",
                "minimumPrice": "",
                "maximumPrice": ""
            }]
        )
        // let categoryItemTable = document.querySelector("tbody");
        // const newRow = categoryItemTable.insertRow();
        
        // //initialize the new rows 
        // let newRowName = newRow.insertCell()
        // let newRowLow = newRow.insertCell()
        // let newRowHigh = newRow.insertCell()
        // let newRowAction = newRow.insertCell()

        // //initialize name input and append to row
        // let rowNameInput = document.createElement("input")
        // rowNameInput.type = "input"
        // rowNameInput.placeholder = "category item name"
        // rowNameInput.name = "categoryItemName"
        // rowNameInput.required = true
        // newRowName.append(rowNameInput)
        
        // //initialize min price input and append to row
        // let rowLowInput = document.createElement("input")
        // rowLowInput.type = "number"
        // rowLowInput.placeholder = "minimum price"
        // rowLowInput.min = "0.00"
        // rowLowInput.step = "0.1"
        // rowLowInput.name = "minimumPrice"
        // rowLowInput.required = true
        // newRowLow.append(rowLowInput)

        // //initialize max price input and append to row
        // let rowHighInput = document.createElement("input")
        // rowHighInput.type = "number"
        // rowHighInput.placeholder =  "maximum price"
        // rowHighInput.min = "0.00"
        // rowHighInput.step = "0.1"
        // rowHighInput.name = "maximumPrice"
        // rowLowInput.required = true
        // newRowHigh.append(rowHighInput)
        // setRedraw(redraw + 1)  

    }

    const removeCategoryItem = (id) => {
        console.log("The issue is coming from removeCategoryItemy.")
        setNewCategoryItems(prevItems => 
            prevItems.filter(item => item.id != id)
        )
    }

    const testSubmitFunction = async (formData) => {
        // let categoryItemNames = formData.getAll("categoryItemName")
        // let categoryItemLowPrice = formData.getAll("minimumPrice")
        // let categoryItemHighPrice = formData.getAll("maximumPrice")
        let categoryName = formData.get("categorySelect")
        console.log("We are indeed getting here")
        let payload = {"items": newCategoryItems.map(item => {
            let highPrice = parseFloat(item.maximumPrice)
            let lowPrice = parseFloat(item.minimumPrice)

            return {
                name: item.name,
                lowDollar: Math.trunc(lowPrice),
                lowCent: Math.round((lowPrice % 1) * 100),
                highDollar: Math.trunc(highPrice),
                highCent: Math.round((highPrice % 1) * 100),
                catName: categoryName
            };
        })}



        // for(let i = 0; i < categoryItemNames.length; i++) {
        //     //Building an object to append to the JSON payload
        //     let lowDollar = Math.trunc(parseInt(categoryItemLowPrice[i]))
        //     let highDollar = Math.trunc(parseInt(categoryItemHighPrice[i]))
        //     let lowCent = Math.trunc(((parseFloat(categoryItemLowPrice[i]) % 1) * 100))
        //     let highCent = Math.trunc((parseFloat(categoryItemHighPrice[i]) % 1) * 100)
        //     console.log(categoryItemLowPrice[i])
        //     payload.items.push({"name": categoryItemNames[i], "lowDollar": lowDollar, "lowCent": lowCent, "highDollar": highDollar, "highCent": highCent, "catName": categoryName})
        // }
        console.log(payload)
        // console.log(JSON.stringify(payload))

        let response = await fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/uploadCategoryItems",
            {"method": "POST",
                "body": JSON.stringify(payload)
            }
        )

        if(response.ok) {
            console.log(JSON.stringify(response.body))
            console.log("it's ok")
            setSavedCategoryItems((prevItems) => [...prevItems, ...newCategoryItems])
            setNewCategoryItems([]);

        } else {
            console.log('Erm what the scallop: ' + response.status)
        }
    }


       

    React.useEffect(() => {
    categories();
}, []);
    return (
    
    <div className={styles.page}>

        <Link href="/" className="button">
            Back To Main
        </Link>
        <Link href="/changePassword" className="button">
                Change Password
            </Link>
      <main className={styles.main}>
        <h1>Organization  Dashboard</h1>
        <div id="catItemsUpload">
            <form action={testSubmitFunction}>
            <button id="newCatItem" type= "button" onClick={ () => addCategoryItem()} formNoValidate>Make new category item</button>
            <button type="submit">Upload Item(s)</button>
            <label>Upload to Category:</label>
            <select name = "categorySelect">
            {
                cat.map(category =>
                <option name= {category.name}>{category.name}</option>
                )
            }
            </select>
            <table>
                <thead>
                    <th>Name</th>
                    <th>Low Price</th>
                    <th>High Price</th>
                    <th>Actions</th>
                </thead>
            <tbody>
              {
                newCategoryItems.map(item => (
                    <tr key= {item.id}>
                    <td><input id="catItemName" type="text" placeholder="category item name" value = {item.name} required onChange={ e => updateCategoryItem(item.id, "name", e.target.value)}/></td>
                    <td><input id="catItemMin" type="number" min="0.00" step = "0.01" placeholder="minimum price" value = {item.minimumPrice} required onChange={ e => updateCategoryItem(item.id, "minimumPrice", e.target.value)}/></td>
                    <td><input id="catItemMax" type="number" min="0.00" step = "0.01" placeholder="maximum price" value = {item.maximumPrice} required onChange={ e => updateCategoryItem(item.id, "maximumPrice", e.target.value)}/></td>
                    <td>
                      <button type="button" onClick={() => removeCategoryItem(item.id)}>&#128465;</button>
                    </td>
                  </tr>
                ))
                }
                
            </tbody>
          </table>
          </form>
        </div>
        <form>
        <label><b>Category Name: </b></label><input name="catName" type="text" />
        
        <p> List of Categories: </p>

        {
            cat.map(category =>
              <p id= {category}>{category.name}</p>
            )
          }

        <p id="categories"></p>
        <button className="button" id = "addCatButton" type="submit" formAction={addCategory}>Add Category</button>
        <button className="button" id = "removeCatButton" type="submit" formAction={removeCategory}>Remove Category</button>
        </form>
      </main>
    </div>
  );
}