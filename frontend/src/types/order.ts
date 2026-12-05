export interface DigitalItem {
  id: string;
  title: string;
  image: string;
  key: string;
}

export interface Order {
  id: string;
  displayId: string;
  customerName: string;
  customerEmail: string;
  createdAtLabel: string;
  items: DigitalItem[];
}
