import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const Layout = () => {
    return (
        <div className="h-screen w-full flex ">
            <div className="fixed left-0 top-0 h-full w-[246px] z-50">
                <Sidebar />
            </div>
            <div className="flex-1 ml-[246px] flex flex-col">
                <div className="fixed top-0 left-[200px] right-0 z-40">
                    <Navbar />
                </div>
                <main className="mt-12 flex-1 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;