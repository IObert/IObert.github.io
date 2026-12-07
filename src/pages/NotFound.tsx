import { Layout } from "@/components/Layout";
import { Prompt } from "@/components/Prompt";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Home } from "lucide-react";
import { usePageMeta } from "@/hooks/usePageMeta";
import { NOT_FOUND_PAGE } from "@/lib/seo";

const NotFound = () => {
  usePageMeta(NOT_FOUND_PAGE);
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <Layout>
      
      <div className="flex min-h-[60vh] items-center justify-center py-12">
        <Card className="max-w-md mx-auto px-8 py-12 text-center">
          <div className="mb-8">
            <Prompt className="mb-4">
              cat this-page
              <span className="cursor-block" aria-hidden="true" />
            </Prompt>
            <h1 className="text-5xl text-primary mb-3">404</h1>
            <p className="text-lg mb-2">Page Not Found</p>
            <p className="text-sm text-muted-foreground leading-relaxed">The page you're looking for doesn't exist or has been moved.</p>
          </div>
          
          <Button asChild size="lg" className="gap-2">
            <Link to="/">
              <Home className="w-4 h-4" />
              Return to Home
            </Link>
          </Button>
        </Card>
      </div>
    </Layout>
  );
};

export default NotFound;
