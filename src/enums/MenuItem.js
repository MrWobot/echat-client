const MenuItem={
	Messages:'messages',
	Friends:'friends',
	Online:'online',
	All:'all',
	Offline:'offline'
};
MenuItem.getClassName=function(value){
	return 'showing-'+value;
};
export default MenuItem;
