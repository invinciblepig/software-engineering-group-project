import jsPDF from "jspdf"
import "jspdf-autotable"
import { autoTable } from 'jspdf-autotable'

export const generatePDF = (data) => {
  let fileName = "JS-pdf"
  const doc = new jsPDF("p", "pt", "a4")

    doc.setFontSize(16)
    // doc.text(data, 20, 20, { maxWidth: 550, align: "left" })
    autoTable(doc, {
      columns: [
        { header: 'ID', dataKey: 'item.name' },
    ],
    body: data.box
  })

    doc.save(`${fileName}.pdf`)

}