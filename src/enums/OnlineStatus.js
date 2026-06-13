const OnlineStatus = {
	Online:'online',
	RecentlyOnline:'recently-online',
	Offline:'offline'
};
OnlineStatus.getCssClass = (value)=>value;
export default OnlineStatus;