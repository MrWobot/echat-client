const AssociateEntryType={
	ReceivedRequest:'received-request',
	SentRequest:'sent-request',
	MyAssociates:'my-associate',
	AddAssociate:'add-associate'
};
AssociateEntryType.getCssClass=function(a){
	return a;
};
export default AssociateEntryType;
