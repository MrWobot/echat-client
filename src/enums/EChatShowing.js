const EChatShowing={
	Pms:'pms',
	Rooms:'rooms',
	Users:'users',
	Profile:'profile',
	Nearby:'nearby',
	Walls:'walls',
	Calendar:'calendar',
	Invites:'invites'
};
EChatShowing.getClassName=function(value){
	return 'showing-'+value;
};
export default EChatShowing;
