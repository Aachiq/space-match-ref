import { ContentTableItem } from "../privacy/PrivacyContentTable"

interface ITermsContentTableProps {
    contentTable: ContentTableItem[]
}

export default function TermsContentTable({ contentTable }: ITermsContentTableProps) {
    return (
        <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-lg p-6 sticky top-24">
                <h3 className="font-serif text-xl text-gray-900 mb-4 font-bold">Contents</h3>
                <nav className="space-y-2">
                    {contentTable.map((section) => (
                        <a
                            key={section.id}
                            href={`#${section.id}`}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            {section.name}
                        </a>
                    ))}
                </nav>
            </div>
        </div>
    )
}
