import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from "./component/Layout.tsx";
import HomePage from "./pages/HomePage.tsx";
import CategoryPage from "./pages/CategoryPage.tsx";
import ArticleDetailPage from "./pages/ArticleDetailPage.tsx";
import SearchPage from "./pages/SearchPage.tsx";
import FavoritesPage from "./pages/FavoritesPage.tsx";
import { FavoritesProvider } from "./hooks/FavoritesProvider.tsx";
import NotFoundPage from "./pages/NotFoundPage.tsx";
import {AuthProvider} from "./hooks/AuthProvider.tsx";
import LoginPage from "./pages/LoginPage.tsx";


function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <FavoritesProvider>
                    <Routes>
                        <Route element={<Layout />}>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/category/:slug" element={<CategoryPage />} />
                            <Route path="/article/:id" element={<ArticleDetailPage />} />
                            <Route path="/search" element={<SearchPage />} />
                            <Route path="/favorites" element={<FavoritesPage />} />
                            <Route path="*" element={<NotFoundPage />} />
                            <Route path="/login" element={<LoginPage />} />
                        </Route>
                    </Routes>
                </FavoritesProvider>
            </AuthProvider>
        </BrowserRouter>
    )
}

export default App
