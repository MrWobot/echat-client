const Project=
{
	Unknown:0,
	FilesRelayClient:1,
	FilesRelayBackend:2,
	TransferServerBackend:3,
	LogViewer:4,
	MaintenanceClient:5,
};
Project.getString = function(value){
	const key = Object.keys(Project).find(key => 
        Project[key] === value);
	if(!key)
		return 'Unknown';
	return key;
};
export default Project;