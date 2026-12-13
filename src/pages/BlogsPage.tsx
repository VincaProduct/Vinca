
import { useState, useEffect, useRef } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { Helmet } from 'react-helmet-async';
import Header from "@/components/Header";
import Footer from "@/components/Footer";
// import BlogHero from "@/components/blog/BlogHero";
import FeaturedArticle from "@/components/blog/FeaturedArticle";
import CategoryFilter from "@/components/blog/CategoryFilter";
import SearchBar from "@/components/blog/SearchBar";
import BlogGrid from "@/components/blog/BlogGrid";
import PopularArticles from "@/components/blog/PopularArticles";
import { BlogSubscribe } from "@/components/blog/BlogSubscribe";
import BlogArticle from "@/components/blog/BlogArticle";
import { BlogCTARenderer } from "@/components/cta/BlogCTARenderer";

const BlogsPage = () => {
  const { slug } = useParams();
  // The category is in the address (/blog?category=...), so article tags can link to it
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category") || "All";
  const setSelectedCategory = (category: string) =>
    setSearchParams(category === "All" ? {} : { category });
  const [searchQuery, setSearchQuery] = useState("");

  // Scroll to top when the slug changes (not on first load of a server-rendered page)
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  // If we have a slug, show individual article
  if (slug) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <BlogArticle slug={slug} />
        <Footer />
      </div>
    );
  }

  // Otherwise show the main blogs listing
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Vinca Wealth Blog | Mutual Funds, Investing & Retirement</title>
        <meta name="description" content="Read articles on mutual funds, goal-based investing and retirement from the Vinca Wealth team." />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
        <link rel="canonical" href="https://vincawealth.com/blog" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://vincawealth.com/blog" />
        <meta property="og:title" content="Vinca Wealth Blog | Mutual Funds, Investing & Retirement" />
        <meta property="og:description" content="Read articles on mutual funds, goal-based investing and retirement from the Vinca Wealth team." />
        <meta property="og:site_name" content="Vinca Wealth" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Vinca Wealth Blog | Mutual Funds, Investing & Retirement" />
        <meta name="twitter:description" content="Read articles on mutual funds, goal-based investing and retirement from the Vinca Wealth team." />
      </Helmet>
      <Header />
      {/* <BlogHero /> */}
      {/* <FeaturedArticle /> */}
      
      {/* Top Page CTAs */}
      <BlogCTARenderer
        blogPostId="blog-listing-page"
        category={selectedCategory !== "All" ? selectedCategory : undefined}
        position="top"
      />
      
      <section className="p-8 sm:py-12 lg:py-16 mt-16">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Main Content */}
            <div className="lg:w-2/3">
              <div className="mb-8">
                <CategoryFilter 
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                />
                <SearchBar 
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />
              </div>
              <BlogGrid 
                selectedCategory={selectedCategory}
                searchQuery={searchQuery}
              />
              
              {/* Bottom Page CTAs */}
              <BlogCTARenderer
                blogPostId="blog-listing-page"
                category={selectedCategory !== "All" ? selectedCategory : undefined}
                position="bottom"
              />
            </div>
            
            {/* Sidebar */}
            <div className="lg:w-1/3 space-y-8">
              <PopularArticles />
              <BlogSubscribe id="subscribe-list" />
              
              {/* Sidebar CTAs */}
              <BlogCTARenderer
                blogPostId="blog-listing-page"
                category={selectedCategory !== "All" ? selectedCategory : undefined}
                position="sidebar"
              />
            </div>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default BlogsPage;
