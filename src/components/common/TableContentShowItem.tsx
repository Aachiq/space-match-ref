import { ReactNode } from "react";

interface ITableContentShowItem {
    id: string;
    title: string;
    children: ReactNode;
}

export default function TableContentShowItem({ id, title, children }: ITableContentShowItem) {
    return (
        <section id={id} className="mb-12">
            <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">{title}</h2>
            {children}
        </section>
    )
}
