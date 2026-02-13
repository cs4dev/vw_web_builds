import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { firstValueFrom, map } from "rxjs";

import { OrganizationService } from "@bitwarden/common/admin-console/abstractions/organization/organization.service.abstraction";
import { AccountService } from "@bitwarden/common/auth/abstractions/account.service";

/**
 * CanActivate guard that redirects users who already have an organization
 * away from the create-organization page to the vault.
 */
export function noOrganizationGuard(): CanActivateFn {
  return async () => {
    const router = inject(Router);
    const organizationService = inject(OrganizationService);
    const accountService = inject(AccountService);

    const userId = await firstValueFrom(accountService.activeAccount$.pipe(map((a) => a?.id)));

    if (!userId) {
      return router.createUrlTree(["/"]);
    }

    const hasOrganization = await firstValueFrom(organizationService.hasOrganizations(userId));

    // If user has an organization, redirect to vault
    if (hasOrganization) {
      return router.createUrlTree(["/vault"]);
    }

    // Allow access if user doesn't have an organization
    return true;
  };
}
