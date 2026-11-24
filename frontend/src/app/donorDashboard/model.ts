import { JSONValue } from "next/dist/server/config-shared"

// ENTITY object
export class Model {
    current_page: number = 0
    page_length: number = 5
    donation_centers: string = ""
    //donation_centers_map = new Map(JSON.parse("[]"))
}