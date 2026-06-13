const AssociatesOperation={
	Alter:1,
	Cancel:2,
	Counter:3,
	Downgrade:4,
	Reject:5,
	Remove:6,
	Request:7,
	Accept:8
};
AssociatesOperation.getText=function(value){
	return Object.keys(AssociatesOperation).find(key => AssociatesOperation[key] === value);
};
export default AssociatesOperation;
