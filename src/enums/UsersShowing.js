const UsersShowing={
	MyProfile:'my-profile',
	OtherUsersProfile:'other-users-profile',
	AssociatesEditor:'associates-editor',
};
UsersShowing.getClassName = function(value){
	return value+'-showing';
};
export default UsersShowing;
