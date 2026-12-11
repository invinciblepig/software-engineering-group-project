import jsPDF from "jspdf"
import { autoTable } from "jspdf-autotable"

export const generatePDF = (data) => {
    const fileName = `Receipt - ${data.donationCenterName}`
    const doc = new jsPDF("p", "pt", "a4")

  
    const pageWidth = doc.internal.pageSize.getWidth()

    doc.setFontSize(22)
    doc.setFont("helvetica", "bold")
    doc.text("Donation Receipt", pageWidth / 2, 50, {
        align: "center"
    })

    doc.setFontSize(11)
    doc.setFont("helvetica", "bold")
    doc.text(`Donation Center: ${data.donationCenterName}`, 40, 115)

    autoTable(doc, {
        startY: 165,
        head: [[
            "Item Name",
            "Category",
            "Donated Value"
        ]],

        body: data.box.map((row) => [
            row.item.name,
            row.item.catName,
            `$${row.priceDollar}.${String(row.priceCent).padStart(2, "0")}`
        ]),

        theme: "striped",

        headStyles: {
            fillColor: [40, 70, 100],
            textColor: 255,
            fontStyle: "bold",
            halign: "center"
        },

        bodyStyles: {
            fontSize: 10,
            cellPadding: 8
        },

        columnStyles: {
            0: { halign: "center", cellWidth: 65 },
            1: { cellWidth: 150 },
            2: { cellWidth: 130 },
            3: { halign: "right" }
        },

        margin: {
            left: 40,
            right: 40
        }
    })
    doc.save(`${fileName}.pdf`)
}
