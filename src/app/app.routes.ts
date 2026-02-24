import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { LayoutComponent } from './shared/layout/layout.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { menuGuard } from './core/guards/menu.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./pages/landing/landing.component').then(m => m.LandingComponent)
    },
    {
        path: 'track',
        loadComponent: () => import('./pages/track/track.component').then(m => m.TrackComponent)
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'register/store',
        loadComponent: () => import('./pages/register/store-register/store-register.component').then(m => m.StoreRegisterComponent)
    },
    {
        path: 'register/delivery-service',
        loadComponent: () => import('./pages/register/delivery-register/delivery-register.component').then(m => m.DeliveryRegisterComponent)
    },
    {
        path: 'dashboard',
        component: LayoutComponent,
        canActivate: [authGuard, menuGuard],
        children: [
            {
                path: '',
                component: DashboardComponent
            },
            {
                path: 'users',
                canActivate: [roleGuard],
                data: { expectedRoles: ['ADMIN'] },
                loadComponent: () => import('./pages/admin/user-list/user-list.component').then(m => m.UserListComponent)
            },
            {
                path: 'admin/roles',
                canActivate: [roleGuard],
                data: { expectedRoles: ['ADMIN'] },
                loadComponent: () => import('./pages/admin/role-list/role-list.component').then(m => m.RoleListComponent)
            },
            {
                path: 'admin/menus',
                canActivate: [roleGuard],
                data: { expectedRoles: ['ADMIN'] },
                loadComponent: () => import('./pages/admin/menu-list/menu-list.component').then(m => m.MenuListComponent)
            },
            {
                path: 'admin/role-menus',
                canActivate: [roleGuard],
                data: { expectedRoles: ['ADMIN'] },
                loadComponent: () => import('./pages/admin/role-menu-mapping/role-menu-mapping.component').then(m => m.RoleMenuMappingComponent)
            },
            {
                path: 'admin/pending-stores',
                canActivate: [roleGuard],
                data: { expectedRoles: ['ADMIN'] },
                loadComponent: () => import('./pages/admin/pending-stores/pending-stores.component').then(m => m.PendingStoresComponent)
            },
            {
                path: 'admin/pending-delivery-services',
                canActivate: [roleGuard],
                data: { expectedRoles: ['ADMIN'] },
                loadComponent: () => import('./pages/admin/pending-delivery-services/pending-delivery-services.component').then(m => m.PendingDeliveryServicesComponent)
            },
            {
                path: 'store/orders',
                canActivate: [roleGuard],
                data: { expectedRoles: ['STORE'] },
                loadComponent: () => import('./pages/store/order-list/order-list.component').then(m => m.OrderListComponent)
            },
            {
                path: 'store/orders/new',
                canActivate: [roleGuard],
                data: { expectedRoles: ['STORE'] },
                loadComponent: () => import('./pages/store/order-create/order-create.component').then(m => m.OrderCreateComponent)
            },
            {
                path: 'delivery/available',
                canActivate: [roleGuard],
                data: { expectedRoles: ['DELIVERY_SERVICE'] },
                loadComponent: () => import('./pages/delivery/available-orders/available-orders.component').then(m => m.AvailableOrdersComponent)
            },
            {
                path: 'delivery/my-deliveries',
                canActivate: [roleGuard],
                data: { expectedRoles: ['DELIVERY_SERVICE'] },
                loadComponent: () => import('./pages/delivery/my-deliveries/my-deliveries.component').then(m => m.MyDeliveriesComponent)
            }
        ]
    },
    { path: '**', redirectTo: '' }
];

