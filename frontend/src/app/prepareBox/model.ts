// ENTITY object
export class Model {
    box: Item[] = []
    categoryItems: Item[] = []
    
}

export class Item {
    itemID: number
    name: string
    lowDollar: number
    lowCent: number
    highDollar: number
    highCent: number
    catName: string

    constructor(iid: number, n: string, ld: number, lc: number, hd: number, hc: number, cn: string) {
        this.itemID = iid
        this.name = n
        this.lowDollar = ld
        this.lowCent = lc
        this.highDollar = hd
        this.highCent = hc
        this.catName = cn
    }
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