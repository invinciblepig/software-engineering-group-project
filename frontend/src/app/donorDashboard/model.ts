import { JSONValue } from "next/dist/server/config-shared"

// ENTITY object
export class Model {
    page_length: number = 5
    search_radius: number = 1

    // 0: normal list, 1: address or ZIP, 2: wishlist item
    use_list: number = 0

    current_page: number = 0
    //donation_centers: string = ""
    donation_centers: DonationCenter[] = []
    donation_center_markers: DonationCenter[] = []
    donation_centers_wishlists: DonationCenter[] = []
    center_lat: number = 0
    center_long: number = 0
    zoom: number = 1
}

export class DonationCenter {
    dcid: number = 0
    name: string = ""
    addr: string = ""
    lat: number = 0
    long: number = 0

    constructor(dc: number, n: string, a: string, la: number, lo: number) {
        this.dcid = dc
        this.name = n
        this.addr = a
        this.lat = la
        this.long = lo
    }
}