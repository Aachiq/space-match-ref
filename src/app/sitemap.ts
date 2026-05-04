import { roomTypes } from "@/data/home";
import { getAllPostsForSitemapService } from "@/lib/sanity/service/post.service";
import { getAllProductsService } from "@/services/product.service";
import { getVirtualStoresService } from "@/services/virtualStore.service";
import { WEBSITE_URL } from "@/utils/constants";
import { getRoomTypeBySubCategory, kebab, roomTypeWithSubcategories, SubCatWithSubSubCategoriesArray } from "@/utils/helpers";
import { CONTENT_TYPES } from "@/lib/sanity/content-types";

const staticRoutes = [
  // ssg pages
  "faq",
  "privacy-policy",
  "terms-of-service",
  "returns-refunds",
  "shipping-delivery",

  // ssr pages
  "",
  "home",
  "virtual-stores",
  "about-us",
  "contact",
  "new",
  "designer-room-styles",
  "designers",

  // static slug-categories pages
  "category/bestsellers",
  "category/all",
]

export default async function sitemap() {
  const stores = await getVirtualStoresService();
  const products = await getAllProductsService(2000);
  const posts = await getAllPostsForSitemapService();

  const staticRoutesList = staticRoutes.map(route => ({
    url: `${WEBSITE_URL}/${route}`,
    lastModified: new Date(),
  }))

  const categoriesPages = roomTypes.map(item => ({
    url: `${WEBSITE_URL}/category/${item.id}`,
    lastModified: new Date(),
  }))

  const virtualStoresRoutesList = stores.map((store) => ({
    url: `${WEBSITE_URL}/virtual-stores/${store.id}`,
    lastModified: new Date(),
  }))

  const productsRoutesList = products.data.map((product) => ({
    url: `${WEBSITE_URL}/product/${product.slug}`,
    lastModified: product.updated_at,
  }))

  const subCategoriesRoutesList = roomTypeWithSubcategories.flatMap(item =>
    item.subcategories.map(subCat => ({
      url: `${WEBSITE_URL}/category/${item.roomType}/${kebab(subCat)}`,
      lastModified: new Date()
    }))
  )

  const subSubCategoriesRoutesList = SubCatWithSubSubCategoriesArray.flatMap(item => {
    const roomType = getRoomTypeBySubCategory(item.subCategory) || 'living-room';

    return item.subSubCategories.map(subSubCategory => ({
      url: `${WEBSITE_URL}/category/${roomType}/${kebab(item.subCategory)}/${kebab(subSubCategory)}`,
      lastModified: new Date()
    }))
  })

  // add content type pages to sitemap
  const contentTypeListingRoutes = CONTENT_TYPES.map((item) => ({
    url: `${WEBSITE_URL}/${item}`,
    lastModified: new Date(),
  }));

  const blogPostsRoutesList = posts.map((item) => ({
    url: `${WEBSITE_URL}/${item.contentType ?? "blogs"}/${item.slug}`,
    lastModified: item.updatedAt
  }))

  return [
    ...staticRoutesList,
    ...contentTypeListingRoutes,
    ...virtualStoresRoutesList,
    ...productsRoutesList,
    ...categoriesPages,
    ...subCategoriesRoutesList,
    ...subSubCategoriesRoutesList,
    ...blogPostsRoutesList
  ];
}