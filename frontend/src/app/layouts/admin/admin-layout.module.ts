import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AdminHeaderComponent } from './components/admin-header.component';
import { AdminSidebarComponent } from './components/admin-sidebar.component';
import { AdminLayoutComponent } from './admin-layout.component';

@NgModule({
  declarations: [AdminLayoutComponent, AdminHeaderComponent, AdminSidebarComponent],
  imports: [CommonModule, RouterModule, SharedModule],
  exports: [AdminLayoutComponent],
})
export class AdminLayoutModule {}
