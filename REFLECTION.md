## Reflection Question

## Week 1:
1- What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?

Imperative UI require us to write sequential instruction telling the browser how to change the DOM manually by managing every DOM approach explicitly. Meanwhile, declarative AI require us to describe what the UI should look like based on the current data or state using JSX. This is where react automatically figures out how to update and render the DOM to match the description of what has been write.

2- Why must a component name start with a capital letter?

In React JSX, lowercase tag names are treated as standard HTML elements. Therefore, component names must start with capital letter to let React JSX tranformer knows it is a custom component and not buitl-in HTML tag.

3- What does a fragment <>...</> do, and why not just use a <div>?

A fragment (<>...</>) let grouping multiple adjacent JSX elements together without adding extra node to the HTML DOM tree. Using <div> wraps your elements in an extra HTML tag, which can disturb CSS styling and add unnecessary clutter to the DOM structure.

4- Name one benefit of splitting the UI into small components.

Reusability as it allow small components to be reused across different parts of an application without duplicating code. It also makes the code easier to read, test and debug since each component handles a single specific responsibility. 

## Week 6:
1. Explain, step by step, what happens from the moment you click
Place order until the new order appears on your Orders page.
Name the functions in your own code that run, and say why you
never call setOrders yourself.

- When "Place Order" button is clicked in CheckoutForm, handlePlaceOrder in CartPage calls placeOrders in services/orders.js. placeOrders combined cart items by vendorId and uses writeBatch(db) with batch.set() to create one order document per vendor in the orders collection with status: 'Received' and createdAt(time when user place order) inside the firestore. Once await batch.commit() finished, clearCart() empties the cart and navigate to My Orders page through '/orders' in OrdersPage. On OrdersPage, useMyOrders hooks invokes subscribeToMyOrders, which include an onSnapshot listener to orders filtered by studentUid. Lastly, we never call setOrders manually because Firestore triggers the onSnapshot callback automtically whenever matching documents are added, updated or deleted.

2. Why is orders a top-level collection, and why does each order
copy vendorName and each item’s name and price instead of
storing only IDs?

- Storing orders as a top-level collection makes it straightforward to query all orders belonging to a spcific student (where('studentUid', '==', uid)) across mltiple vendors without running collection-group queries. Copying vendorName, item name, and item price directly into each order document acts as an unchangeable historical snapshot. Therefore, if a vendor later increase an item price or rename their vendor, past customer receipts and order totals remain unchangeable and accurate, and do not require SQl style joins across collections.

3. Your personal feature: which Firestore path and fields hold its
data, and which line of your code reads it? Paste that line.

- My dietary tags feature reads from the menu subcollection path, specifically the tags string array field on each menu document. When tags are ticked, subscribeToMenu in services/vendors.js filters the live query with the target item of ticked tags and the search rule, where if the items exists with the ticked tags.

## Week 7:
1. The menu rule:
    match /menu/{itemId} {
        allow read: if true;
        allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);
      }

- This rule controls access to every menu item document inside a vendor menu subcollection. Anyone, including guest who have not logged in can read the vendor menus on the vendor pages. However, admin and vendor owner who has signed in and have the right uid to the website are allow to update, delete or add new menu item. Additionally, anyone who have not signed in or has signed in will be rejected by Firestore if they try to change anything that is not their authority.

2. users: Only the account owner who have uid or an admin can read a profile. A user can create and update their own profile only if they are student. Meanwhile, admin can change roles or update and delete used documents
vendors: Anyone can read vendor that has been approved by admin, while pending vendors can only be read by vendor owner and admin. Signed in uers can create and send a vendor application to admin and get their own owner uid. Vendor owner can update their own stall, such as opening remarks and food status, while admin can only approved vendor applications or delete them inside the website.
menu: Anyone can read menu items, but only the vendor owner or an admin can create, update, add or delete the menu.
order: Only logged in user who place an order can read and change their order status and history, while vendor owner can only approved the food that is in their menu. Once the food is approved, vendor owner can update the status of the food being processed. Additionally, Admin can read and update student order through Firestore. 

3. Hiding links or buttons in React using RoleRoute or conditional rendering only removes visual elements from the browser DOM. This is because react runs entirely on the client device, any user can open the browser developer tools console and inspect the bundled JavaScript or network request, and call Firestore SDK functions like update document directly against the database. Firestore security rules actually stop unauthorized changes because Google server evaluate those rules on every incoming database request before any data is read or modified.

## Week 8:
1.
a. validation.test
- Check that valid checkout inputs pass with no errors. Additionally, empty fields return all missing messages, and pickup time outside the vendor operating hours are rejected. This would catch bugs when a student submit an empty checkout form or select a pickup time outside the vendor operating hours.
b. MenuItemCard.test
- Confirm the dish name and price with the correct formatting rule can appear on screen. Moreover, clicking "Add to cart" button calls onAdd function with the menu item, and the button becomes disabled and notify "Sold out" when the availability=false. This would catch bugs if sold out dishes can still be added to the cart or display price with a missing decimals or wrong format.
c. ProtectedRoute.test
- uses a mock useAuth hooks to check that unauthentication guest visiting "My orders" page are redirected to login page, while signed in users can view their orders in "My orders" page normally. This would catch bugs in the route guard where a guest accidentally gains access to "My orders" page or get stuck on a blank screen.
d. features.test
- This test check my personal dietary tags filter when no tags are ticked by returning all dishes and when one of the tags is ticked, it will returned menu item that match the selected tag, while safely ignoring items that does not have selected tag. This would catch bugs where the filter crashes on item missing tags or shows dishes that only match one of the two selected tags.

2. First, I ran 'npm run test:run' to verify all 11 tests and 4 test file passed, then i initialized firebase Hosting with using dist as the public directory and enable the single page app rewrite rule in firebase.json alongside my firestore.rules path. Next, i ran npm run deploy to compile my the production bundle and upload the app to 'https://CampusEats-2415895.web.app'. The error that i encounter was a blank screen because 'React.lazy()' in 'App.jsx' expected default exports, whereas 'DashboardPage', 'AdminPage', and 'SeedPage' only had named export function. I fixed it by adding 'export default' to those three page files and redeploying.

3. I would separate pure business logic like chekout validation, vendor opening hours check and my dietary tags filter into individual files like validation.js and features.js much earlier instead of writing them directly inside react components. This is beacuse keeping the logic inside UI components made it much harder to reuse across pages and required refactoring  before i could write clean Vitest unit tests. Moreover, separating data logic from react components from the beginning makes debugging, performance tuning with 'useMemo', and automated testing much faster.