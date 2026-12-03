ProductTax Calculation For SLTMOBITEL

## Package data

Lookup and Search load records from the same MongoDB-backed HTTP API on page load and when you click **Refresh packages**. The frontend does not need a rebuild when the records change.

To use a different backend, add the full endpoint to a local `.env.local` file or set it in your frontend build environment, then restart the development server or rebuild the deployed frontend.

```dotenv
REACT_APP_PACKAGES_API_URL=https://your-backend.example/api/packages
```

The endpoint should return a JSON array. Each record needs a package code (`PKG` or `Packages`). Lookup uses numeric `ACF` and `BUCD` values, including explicit zeros. It uses `RentalExcludeTax` or `Rental` as the pre-tax rental where provided, and otherwise adds ACF and BUCD. Keep MongoDB credentials on the backend.
